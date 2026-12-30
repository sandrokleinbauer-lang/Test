/* Spielwelt: reine Logik ohne Grafik (laeuft auch im Test unter Node). y zeigt nach oben, Einheit = Kachel.
   Figur: form 0 = zu Fuss, 1 = auf dem Bagger. mut = Mutationen des Baggers (gun, arm, jet), mega = Restzeit Riesenbagger. */
(function (root) {
  'use strict';
  var G = 34;
  function rng(s) { return function () { s |= 0; s = s + 0x6D2B79F5 | 0; var t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function sgn(v) { return v < 0 ? -1 : 1; }
  var FOE = { mole: 1, hog: 1, bee: 1, peng: 1, roll: 1, robo: 1 };
  var MUT = { G: 'gun', A: 'arm', J: 'jet' };
  function World(level, opt) {
    var w = this, sid = 0;
    w.L = level; w.easy = !!opt.easy; w.th = level.th; w.t = 0; w.ev = []; w.rnd = rng(level.len * 1000 | 0); w.S = level.S; w.len = level.main || level.len; w.goal = level.goal;
    ['nuts', 'stars', 'solids', 'plats', 'foes', 'piles', 'cones', 'lights', 'pick', 'signs', 'pops', 'zips', 'kans', 'turbos', 'shots', 'esh'].forEach(function (k) { w[k] = []; });
    w.got = { nuts: 0, stars: 0, total: 0 }; w.state = 'play'; w.gt = 0; w.scoops = 0; w.slow = 0; w.rig = null;
    var box = function (k, o, hw, h, hp) { var s = { k: k, x0: o.x - hw, x1: o.x + hw, y0: o.y, y1: o.y + h, x: o.x, y: o.y, hp: hp, sh: 0, bump: 0 }; w.solids.push(s); return s; };
    level.items.forEach(function (o) {
      var a = o.a, s;
      switch (o.t) {
        case 'n': w.nuts.push({ x: o.x, y: o.y, r: w.nuts.length * .13 }); w.got.total++; break;
        case 'S': w.stars.push({ x: o.x, y: o.y, id: sid++ }); break;
        case 'c': box('c', o, .5, 1, 1); break;
        case 'Z': box('Z', o, .5, 1, 1); break;
        case 'B': box('B', o, .82, 1.5, w.easy ? 1 : 2); break;
        case 'k1': box('k1', o, 1, 1, 1e9); break;
        case 'k2': box('k2', o, 1, 2, 1e9); break;
        case 'T': s = box('T', o, .85, .5, 1e9); s.sq = 0; break;
        case 'Q': s = box('Q', o, .5, 1, 1e9); s.c = a[0] || 'n'; s.n = s.c === 'N' ? 6 : 1; if (s.c === 'S') s.id = sid++; break;
        case 'pk': box('pk', o, .95, 1.95, 1); break;
        case 'R': s = box('R', o, .72, 1.28 + (a[1] || 0), 1e9); s.to = a[0]; break;
        case 'bg': s = box('bg', o, .5, 1.72, 1e9); s.T = a[0] || 3; s.c = 1; break;
        case 'pl': w.plats.push({ k: 'pl', w: a[0], x: o.x, y: o.y, x0: o.x - a[0] / 2, x1: o.x + a[0] / 2, dx: 0, dy: 0, dip: 0 }); break;
        case 'mv': w.plats.push({ k: 'mv', w: 3.2, bx: o.x, by: o.y, rx: a[0], ry: a[1], T: a[2], x: o.x, y: o.y, x0: o.x - 1.6, x1: o.x + 1.6, dx: 0, dy: 0, dip: 0 }); break;
        case 'P': w.piles.push({ x: o.x, y: o.y, st: 0, c: a[0] || 'n', pop: 0, id: a[0] === 'S' ? sid++ : -1 }); break;
        case 'cone': w.cones.push({ x: o.x, y: o.y, hit: 0, vx: 0, vy: 0, r: 0, vr: 0 }); break;
        case 'L': w.lights.push({ x: o.x, y: o.y, on: false }); break;
        case 'sign': w.signs.push({ x: o.x, y: o.y }); break;
        case 'zip': w.zips.push({ x: o.x, y: o.y, dx: a[0], dy: a[1], s: 0, act: false }); break;
        case 'kan': w.kans.push({ x: o.x, y: o.y, dx: a[0], dh: a[1] || 0, sq: 0, ang: -.35, lock: 0 }); break;
        case 'tu': w.turbos.push({ x: o.x, y: o.y, on: 0 }); break;
        case 'H': case 'U': case 'M': case 'K': case 'G': case 'A': case 'J': case 'X': w.pick.push({ k: o.t, x: o.x, y: o.y }); break;
        default: if (FOE[o.t]) w.foes.push({ k: o.t, x: o.x, y: o.y, bx: o.x, by: o.y, a: a, t: w.foes.length * .7, dir: -1, on: true, up: 0, fly: 0, vx: 0, vy: 0, r: 0, slide: 0 });
      }
    });
    w.solids.forEach(function (s) { if (s.k === 'c' || s.k === 'Z') s.fl = s.y0 > w.under(s) + .15; });
    w.nStars = sid; w.starGot = [];
    var bs = level.boss; w.boss = bs ? { k: bs.k, x: bs.x1 - 6.5, y: w.gh(bs.x1 - 6.5), x0: bs.x0, x1: bs.x1, st: 'wait', t: 0, dir: -1, vul: false, inv: 0, hit: 0, sq: 0, did: 0, up: bs.k === 'king' ? 0 : 1, n: 0, r: 0, vx: 0, vy: 0, max: { king: 8, walze: 8, golem: 10, rost: 14 }[bs.k], hw: { king: 1.15, walze: 1.9, golem: 1.2, rost: 1.7 }[bs.k], h: { king: 3.1, walze: 2.6, golem: 3.2, rost: 2.7 }[bs.k] } : null; if (w.boss) w.boss.hp = w.boss.max;
    w.p = { x: 3, y: w.gh(3), px: 3, py: 0, vx: 0, vy: 0, face: 1, gr: true, on: null, coy: 0, jb: 0, jn: 0, dig: 0, digHit: false, stomp: false, inv: 0, hearts: 3, helm: false, mag: 0, ang: 0, spin: 0, idle: 0, happy: 0, squash: 0, stuck: 0, latch: 0, safe: 3,
      form: opt.form ? 1 : 0, mut: { gun: !!(opt.mut && opt.mut.gun), arm: !!(opt.mut && opt.mut.arm), jet: !!(opt.mut && opt.mut.jet) }, lastMut: opt.lastMut || '', mega: 0, roll: 0, whirl: 0, wt: 0, cool: 0, fuel: 1.6, jet: false, boost: 0, sprint: 0, chain: 0, landT: -9, wall: 0, wj: 0, cb: 0, cbT: -9, zip: null, fly: 0 };
    w.cp = 3; w.step0();
  }
  var P = World.prototype;
  P.emit = function (t, x, y, d) { this.ev.push({ t: t, x: x, y: y, d: d }); };
  P.hw = function () { var p = this.p; return p.mega > 0 ? 1.05 : p.form ? .6 : .4; };
  P.ht = function () { var p = this.p; return p.mega > 0 ? 5 : p.form ? 2.7 : p.roll > 0 ? 1.1 : 2.05; };
  P.anyMut = function () { var m = this.p.mut; return m.gun || m.arm || m.jet; };
  /* Bodenhoehe oder null (Grube) */
  P.gh = function (x) { var i = Math.floor(x * 2); if (i < 0) i = 0; var s = this.S[i]; if (!s) return null; var f = x * 2 - i; return s[0] + (s[1] - s[0]) * f; };
  P.gsup = function (x) { var g = this.gh(x); if (g !== null) return g; var d = this.p.form ? .42 : .28, a = this.gh(x - d), b = this.gh(x + d); return a === null ? b : b === null ? a : Math.max(a, b); };
  P.step0 = function () { var i, p, s; for (i = 0; i < this.plats.length; i++) { p = this.plats[i]; if (p.k === 'mv') { s = Math.sin(this.t * 2 * Math.PI / p.T); p.nx = p.bx + p.rx * s; p.ny = p.by + p.ry * (p.rx ? 0 : s) + (p.ry > 0 ? p.ry : 0); p.dx = p.nx - p.x; p.dy = p.ny - p.y; p.x = p.nx; p.y = p.ny; p.x0 = p.x - p.w / 2; p.x1 = p.x + p.w / 2; } } };

  /* ================= Hauptschritt */
  P.step = function (dt, I) {
    var w = this, p = w.p, st = w.state;
    if (w.slow > 0) { w.slow -= dt; dt *= .3; }
    if (st === 'morph' || st === 'mount') { w.gt += dt; p.happy = Math.max(p.happy, .3); if (st === 'mount') w.mountStep(dt); else if (w.gt > .75) { w.state = 'play'; } return; }
    w.t += dt; p.px = p.x; p.py = p.y; w.step0();
    if (st === 'goal') { w.goalStep(dt); w.foeStep(dt); w.shotStep(dt); w.collect(dt); return; }
    if (st === 'rescue') { w.rescueStep(dt); w.foeStep(dt); return; }
    if (st === 'pipe') { w.pipeStep(dt); return; }
    if (st === 'kan') { w.kanStep(dt, I); w.foeStep(dt); return; }
    if (st === 'dead') { w.gt += dt; p.vy -= G * dt; p.y += p.vy * dt; if (w.gt > 1.5) w.respawn(); return; }
    if (st !== 'play') return;
    var easy = w.easy, foot = !p.form, mega = p.mega > 0, bs = w.boss && w.lock ? w.boss : null;
    ['inv', 'happy', 'mag', 'cool', 'whirl', 'wj', 'boost'].forEach(function (k) { if (p[k] > 0) p[k] = Math.max(0, p[k] - dt); });
    if (p.mega > 0) { p.mega -= dt; if (p.mega <= 0) { p.mega = 0; p.inv = 1; w.emit('shrink', p.x, p.y + 1.5); } }
    if (p.fly > 0) { w.flyStep(dt); w.collect(dt); w.foeStep(dt); w.shotStep(dt); return; }
    if (p.zip) { w.zipStep(dt, I); w.collect(dt); w.foeStep(dt); w.shotStep(dt); return; }

    /* ---- Laufrichtung und Tempo */
    var max = foot ? 7.4 : mega ? 7.2 : p.mut.jet ? 8.2 : 7, dir = 0, auto = null;
    if (easy) { dir = I.l ? (p.gr ? -.6 : 0) : 1; max = foot ? 4.7 : 4.5; if (!p.gr) max = 5.6; }
    else if (I.latch) { if (I.rp) p.latch = p.latch < 0 ? 0 : 1; if (I.lp) p.latch = p.latch > 0 ? 0 : -1; dir = p.latch; }
    else { dir = (I.r ? 1 : 0) - (I.l ? 1 : 0); p.latch = 0; }
    if (easy) {   /* Leicht: Hindernisse selbst wegbaggern, Boss selbst angreifen */
      if (bs) dir = w.easyBoss(I, bs);
      if (!bs && p.gr && dir > 0) { auto = w.reach(1.75); if (auto) { if (!p.dig && !p.whirl) I.dig = true; dir = 0; } }
      if (p.gr && !auto && w.solids.some(function (s) { return s.k === 'Q' && s.n > 0 && s.c !== 'n' && s.c !== 'N' && Math.abs(s.x - p.x - .35) < .16 && s.y0 > p.y + 2 && s.y0 < p.y + 5; })) I.jump = true;
      if (p.form && p.cool <= 0 && (p.mut.gun || p.mut.arm)) { var gn = p.mut.gun; if (w.foes.some(function (f) { return f.on && !f.fly && !f.slide && Math.abs(f.y - p.y) < 2 && f.x - p.x > -1 && f.x - p.x < (gn ? 8 : 2.6) && (f.k !== 'mole' || f.up > .4) && (f.k !== 'roll' || f.child); })) I.dig = true; }
    }
    /* Sprint: zu Fuss nach kurzer Zeit Vollgas */
    if (foot && !easy && p.gr && dir && Math.abs(p.vx) > 6.8 && sgn(p.vx) === dir) p.sprint = Math.min(1.4, p.sprint + dt); else if (p.gr && (!dir || sgn(p.vx) !== dir || Math.abs(p.vx) < 5)) p.sprint = 0;
    if (p.sprint > .9) max = 9.4;
    if (p.boost > 0) { max = 13; if (easy) dir = 1; else if (!dir) dir = p.face; }
    if (p.dig && p.gr && !p.mut.gun) max *= .5;
    /* Purzelbaum */
    if (p.roll > 0) { p.roll -= dt; dir = p.face; max = 11; if (p.roll <= 0 && p.gr) { p.roll = 0; } }
    if (I.down && foot && p.gr && !p.roll && Math.abs(p.vx) > 3.4 && !w.reach(1.6)) { p.roll = .5; p.vx = p.face * 11; I.dig = false; w.emit('roll', p.x, p.y); }
    var acc = p.gr ? (dir ? (foot ? 30 : 24) : 30) : 18, tv = dir * max; if (p.boost > 0) acc = 60; if (p.wj > 0) { acc = 3; tv = p.vx; }
    p.skid = p.gr && dir && Math.abs(p.vx) > 3 && sgn(p.vx) !== sgn(dir) ? 1 : 0; if (dir && p.wj <= 0) p.face = dir > 0 ? 1 : -1;
    if (p.vx < tv) p.vx = Math.min(tv, p.vx + acc * dt * (p.vx < 0 && tv > 0 ? 1.5 : 1)); else p.vx = Math.max(tv, p.vx - acc * dt * (p.vx > 0 && tv < 0 ? 1.5 : p.vx > max ? .5 : 1));
    if (p.stomp) p.vx *= .9;
    if (p.on) { p.x += p.on.dx; p.y += p.on.dy; }

    /* ---- Springen */
    p.jb = I.jump ? .15 : Math.max(0, p.jb - dt); p.coy = p.gr ? .12 : Math.max(0, p.coy - dt);
    if (p.jb > 0 && p.coy > 0) {
      var vy = mega ? 17 : foot ? 15.6 : 15.2; p.chain = !easy && w.t - p.landT < .18 && Math.abs(p.vx) > 4.5 ? p.chain + 1 : 1;
      if (p.chain >= 3) { vy = 18.6; p.spin = .8; p.chain = 0; p.happy = 1; p.full = true; w.emit('jump3', p.x, p.y); } else { p.full = !!I.full; w.emit('jump', p.x, p.y, p.chain); }
      if (p.roll > 0) { p.roll = 0; p.boost = Math.max(p.boost, .5); p.full = true; }
      if (easy) vy = 14.8; p.vy = vy; p.gr = false; p.on = null; p.coy = 0; p.jb = 0; p.jn = 1; p.dig = 0; p.squash = -.16;
    } else if (I.jump && p.wall && !p.gr && foot) { p.vy = 14.6; p.vx = -p.wall * 8.2; p.face = -p.wall; p.wj = .2; p.jn = 1; p.full = true; p.jb = 0; p.spin = 0; w.emit('walljump', p.x + p.wall * .4, p.y + .6); if (p.latch) p.latch = -p.wall; }
    else if (I.jump && !p.gr && p.jn < 2 && !p.stomp) { p.vy = Math.max(p.vy, 0) * .15 + 12.8; p.jn = 2; p.jb = 0; p.spin = .55; p.full = true; w.emit('jump2', p.x, p.y); }
    if (!p.gr && p.vy > 5 && !I.hold && !p.full && p.jn === 1) p.vy -= 46 * dt;
    /* Raketen: in der Luft Springen halten */
    p.jet = false; if (p.mut.jet && p.form && !p.gr && I.hold && p.vy < 5 && p.fuel > 0 && !p.stomp) { p.jet = true; p.fuel -= dt; p.vy = Math.min(6.4, p.vy + 74 * dt); p.jn = 2; } if (p.gr) p.fuel = 1.6;
    /* Stampfer / Angriff */
    if (I.stomp && !p.gr && !p.stomp && p.vy < 11 && !p.jet) { p.stomp = true; p.vy = -21; p.spin = 0; w.emit('stomp0', p.x, p.y); }
    if (I.dig) w.attack();
    var DT = foot ? .30 : .44, HT = foot ? .08 : .15; if (p.dig) { p.dig += dt; if (!p.digHit && p.dig > HT) { p.digHit = true; w.digHit(); } if (p.dig > DT) p.dig = 0; }
    if (p.whirl > 0) { p.wt -= dt; if (p.wt <= 0) { p.wt = .14; w.blast(p.x, p.y + 1.3, 2.75, 1); } if (!p.gr && p.vy < -3) p.vy = -3; }
    p.spin = Math.max(0, p.spin - dt); p.vy -= (p.stomp ? 50 : easy ? G * .82 : G) * dt; if (p.vy < -22) p.vy = -22;
    p.wall = 0; w.moveX(p.vx * dt); if (foot && !p.gr && w.blocked && dir && p.vy < 4 && !p.stomp) { p.wall = p.face; if (p.vy < -3.6) p.vy = -3.6; } w.moveY(p.vy * dt);
    /* Steigung */
    var ta = 0; if (p.gr && !p.on && p.gt) { var a = w.gh(p.x - .5), b = w.gh(p.x + .5); if (a !== null && b !== null && Math.abs(b - a) < 1.1) ta = Math.atan(b - a); } p.ang += (ta - p.ang) * Math.min(1, dt * 14);
    p.squash += (0 - p.squash) * Math.min(1, dt * 10); p.idle = Math.abs(p.vx) < .2 && p.gr && !p.dig ? p.idle + dt : 0; if (p.gr && w.t - p.cbT > .5) p.cb = 0;
    /* Leicht: festgefahren -> huepft selbst */
    if (easy && !bs) { if (Math.abs(p.x - p.px) < .004 && p.gr && !I.l && !p.dig && !p.whirl && !auto) p.stuck += dt; else if (p.gr) p.stuck = Math.max(0, p.stuck - dt * 2); if (p.stuck > .8) { p.stuck = 0; p.vy = 14.8; p.gr = false; p.jn = 1; p.full = true; p.auto2 = true; w.emit('jump', p.x, p.y); } if (p.auto2) { if (p.gr) p.auto2 = false; else if (p.vy < 2 && p.jn < 2 && w.blocked) { p.jn = 2; p.vy = 12.8; p.spin = .55; w.emit('jump2', p.x, p.y); } } }
    w.stack(dt); if (mega) w.smash();
    /* Leicht: Paket nicht ueberspringen */
    if (easy && foot && !p.gr) for (var pi = 0; pi < w.solids.length; pi++) { var ps = w.solids[pi]; if (ps.k === 'pk' && Math.abs(ps.x - p.x) < .8 && p.y > ps.y1 - .5) { w.breakIt(pi); return; } }
    w.gadgets(I); if (w.state !== 'play') return;
    w.collect(dt); w.foeStep(dt); w.coneStep(dt); w.shotStep(dt); w.rigStep(dt); w.bossStep(dt); if (w.state !== 'play') return;
    /* Grube */
    if (p.gr && !p.on && w.gh(p.x) !== null) { p.safeT = (p.safeT || 0) + dt; if (p.safeT > .1 && w.gh(p.x - 1) !== null && w.gh(p.x + 1) !== null) p.safe = p.x; } else p.safeT = 0;
    if (p.y < w.pitLow(p.x) - 2.0) w.fall();
    if (p.x > w.goal - 1.2 && p.x < w.len && p.gr && !w.lock) { w.state = 'goal'; w.gt = 0; w.truckX = w.goal + 5.6; p.vx = 0; p.face = 1; p.latch = 0; p.roll = p.whirl = p.boost = p.sprint = 0; if (p.mega) p.mega = 0; w.emit('goal', p.x, p.y); }
  };
  P.pitLow = function (x) { for (var i = 0; i < this.L.pits.length; i++) { var q = this.L.pits[i]; if (x > q[0] - 1 && x < q[1] + 1) return q[2]; } var g = this.gh(x); return g === null ? -4 : g; };

  /* gestapelte Kisten und Ziegel rutschen nach, wenn unten etwas fehlt (fl = haengt absichtlich in der Luft) */
  P.under = function (s) { var g = this.gh(s.x), t = g === null ? -99 : g, i, o; for (i = 0; i < this.solids.length; i++) { o = this.solids[i]; if (o !== s && o.y1 <= s.y0 + .12 && o.x1 > s.x0 + .1 && o.x0 < s.x1 - .1 && o.y1 > t) t = o.y1; } return t; };
  P.stack = function (dt) { var i, s, t; for (i = 0; i < this.solids.length; i++) { s = this.solids[i]; if ((s.k !== 'c' && s.k !== 'Z') || s.fl || Math.abs(s.x - this.p.x) > 14) continue; t = this.under(s); if (s.y0 > t + .005) { s.v = (s.v || 0) + 30 * dt; var d = Math.min(s.y0 - t, s.v * dt); s.y0 -= d; s.y1 -= d; s.y -= d; if (s.y0 <= t + .006) { if (s.v > 4) this.emit('thud', s.x, s.y0); s.v = 0; } } } };

  /* ================= Bewegung und Kollision */
  P.moveX = function (dx) {
    var p = this.p, i, s, x = p.x + dx, w = this.L.walls, HW = this.hw(), HT = this.ht(), mega = p.mega > 0; this.blocked = false;
    for (i = 0; i < w.length; i++) { s = w[i]; if (Math.abs(s.x - x) > 2) continue; if (p.y + .28 < s.top) { if (s.dir > 0 && p.x < s.x && x + HW > s.x) { x = s.x - HW; this.blocked = true; p.vx = Math.min(p.vx, 0); } else if (s.dir < 0 && p.x > s.x && x - HW < s.x) { x = s.x + HW; this.blocked = true; p.vx = Math.max(p.vx, 0); } } }
    for (i = this.solids.length - 1; i >= 0; i--) { s = this.solids[i]; if (s.x0 > x + 3 || s.x1 < x - 3) continue; if (p.y + .2 < s.y1 && p.y + HT > s.y0) {
      if (mega && s.k !== 'R' && s.k !== 'T') continue;
      if ((p.boost > 0 || p.roll > 0) && s.hp < 100 && s.x1 > x - HW && s.x0 < x + HW) { this.breakIt(i); continue; }
      if (p.x <= s.x0 && x + HW > s.x0) { x = s.x0 - HW; this.blocked = true; p.vx = Math.min(p.vx, 0); } else if (p.x >= s.x1 && x - HW < s.x1) { x = s.x1 + HW; this.blocked = true; p.vx = Math.max(p.vx, 0); }
      else if (p.x > s.x0 && p.x < s.x1) { x += (p.x < s.x ? -1 : 1) * .08; } } }
    var lo = 1, hi = this.len - 2, B = this.L.bonus; if (B && p.x > this.len) { lo = B[0] + 1; hi = B[1] - 1; } if (this.lock) { lo = this.boss.x0 + .8; hi = this.boss.x1 - .8; if (x < lo || x > hi) this.blocked = false; } p.x = clamp(x, lo, hi);
  };
  P.moveY = function (dy) {
    var p = this.p, y0 = p.y, y = y0 + dy, i, s, was = p.gr, top = -1e9, on = null, vy = p.vy, HT = this.ht(), hw = this.hw(), mega = p.mega > 0, sw = hw * .8; p.gt = false;
    if (dy > 0 && !mega) { var hitI = -1, hd = 9; for (i = 0; i < this.solids.length; i++) { s = this.solids[i]; if (s.x1 > p.x - hw * .85 && s.x0 < p.x + hw * .85 && y0 + HT <= s.y0 + .1 && y + HT > s.y0 && Math.abs(s.x - p.x) < hd) { hitI = i; hd = Math.abs(s.x - p.x); } } if (hitI >= 0) { s = this.solids[hitI]; y = s.y0 - HT; p.vy = -1.5; this.headHit(hitI); } }
    if (p.vy <= 0) {
      var g = this.gsup(p.x); if (g !== null && (y <= g || (was && !p.on && y - g < .45 && p.vy > -8)) && y0 > g - .9) { top = g; p.gt = true; }
      for (i = 0; i < this.solids.length; i++) { s = this.solids[i]; if (mega && s.k !== 'R' && s.k !== 'T') continue; if (s.x1 > p.x - sw && s.x0 < p.x + sw && y0 >= s.y1 - .22 && y <= s.y1 && s.y1 > top) { top = s.y1; on = s; p.gt = false; } }
      for (i = 0; i < this.plats.length; i++) { s = this.plats[i]; if (s.x1 > p.x - sw * .85 && s.x0 < p.x + sw * .85 && y0 - s.dy >= s.y - .16 && y <= s.y + (p.on === s ? .1 : 0) && s.y > top) { top = s.y; on = s; p.gt = false; } }
    }
    if (top > -1e8) {
      if (on && on.k === 'T') { on.sq = 1; p.y = top; p.vy = p.stomp ? 24.5 : 21.5; p.gr = false; p.jn = 1; p.full = true; p.stomp = false; p.on = null; p.happy = .8; p.spin = .7; p.roll = 0; this.emit('boing', p.x, p.y); return; }
      if (on && p.stomp && on.hp < 100) { i = this.solids.indexOf(on); this.hit(i, 2); p.vy = on.k === 'Z' ? -12 : 6; p.stomp = on.k === 'Z'; p.y = top; this.shock(); return; }
      if (on && p.stomp && on.k === 'Q') this.bump(on, true);
      if (!was) { this.emit(p.stomp ? 'slam' : 'land', p.x, top, -vy); p.squash = Math.min(.22, -vy * .012); if (on) on.dip = .14; if (p.stomp || (mega && vy < -8)) this.shock(); p.landT = this.t; }
      p.y = top; p.vy = 0; p.gr = true; p.on = on && (on.k === 'pl' || on.k === 'mv') ? on : null; p.onS = on; p.jn = 0; p.stomp = false; p.spin = 0;
    } else { p.y = y; p.gr = false; p.on = null; p.onS = null; }
  };
  P.headHit = function (i) { var s = this.solids[i]; if (s.k === 'Q') this.bump(s); else if (s.hp < 100) this.breakIt(i); else this.emit('land', s.x, s.y0, 5); };
  /* ?-Block anstossen */
  P.bump = function (s, down) {
    var w = this, p = w.p; if (s.n <= 0) { w.emit('thud', s.x, s.y0); return; } s.n--; s.bump = down ? -1 : 1; w.emit('block', s.x, s.y + .5);
    w.foes.forEach(function (f) { if (f.on && !f.fly && Math.abs(f.x - s.x) < .9 && Math.abs(f.y - s.y1) < .6) w.launch(f); });
    var c = s.c, y = down ? s.y0 - .9 : s.y1 + .1; if (c === 'n' || c === 'N') { w.pop(s.x, y + .3, 0, 1); w.pop(s.x, y + .3, 1, 2); return; }
    if (c === 'S') { w.stars.push({ x: s.x, y: y, id: s.id, pop: .45, vy: 7 }); w.emit('found', s.x, y); return; }
    if (c === 'm') c = !p.form ? 'K' : !p.mut.gun ? 'G' : !p.mut.arm ? 'A' : !p.mut.jet ? 'J' : 'X';   /* naechste fehlende Mutation */
    else if (MUT[c] && !p.form) c = c;
    w.pick.push({ k: c, x: s.x, y: y, vy: down ? 0 : 7, vx: p.face * 1.6, t: 0, free: 1 }); w.emit('found', s.x, y + .5);
  };

  /* ================= Angriff */
  P.attack = function () {
    var w = this, p = w.p; if (p.dig || p.whirl > 0 || p.roll > 0 || p.stomp) return;
    if (p.form && p.mega <= 0) {
      if (p.mut.arm) { if (p.cool > 0) return; p.whirl = .55; p.wt = 0; p.cool = .62; w.emit('whirl', p.x, p.y + 1.3); if (p.mut.gun) { for (var i = 0; i < 6; i++) { var a = -.25 + i * (Math.PI + .5) / 5; w.shoot(p.x + Math.cos(a) * 1.2, p.y + 1.5 + Math.sin(a), Math.cos(a) * 14, Math.sin(a) * 14); } } return; }
      if (p.mut.gun) { if (p.cool > 0) return; p.cool = .24; p.gt2 = .16; w.emit('shoot', p.x + p.face * 2.1, p.y + 1.5); w.shoot(p.x + p.face * 1.6, p.y + 1.45, p.face * 16 + p.vx * .5, 1.5); p.digHit = true; w.digHit(1.7, true); return; }
    }
    p.dig = 1e-4; p.digHit = false; w.emit(p.form ? 'dig' : 'swing', p.x + p.face * 1.4, p.y + .5);
  };
  P.shoot = function (x, y, vx, vy) { this.shots.push({ x: x, y: y, vx: vx, vy: vy, t: 0, r: 0, b: 0 }); };
  P.reach = function (r) {
    var p = this.p, i, s; for (i = 0; i < this.solids.length; i++) { s = this.solids[i]; if (s.hp < 100 && s.x0 > p.x && s.x0 - p.x < r && s.y0 < p.y + 1.4 && s.y1 > p.y + .2) return s; }
    for (i = 0; i < this.piles.length; i++) { s = this.piles[i]; if (s.st < 3 && s.x - p.x > .4 && s.x - p.x < r + .3 && Math.abs(s.y - p.y) < .8) return s; } return null;
  };
  P.digHit = function (rng_, quiet) {
    var w = this, p = w.p, f = p.face, any = false, i, R = rng_ || (p.mega > 0 ? 4.6 : p.form ? 2.35 : 1.85), H = p.mega > 0 ? 3.4 : 1.6, a = p.x + f * .1, b = p.x + f * R, x0 = Math.min(a, b), x1 = Math.max(a, b);
    for (i = w.solids.length - 1; i >= 0; i--) { var s = w.solids[i]; if (s.x1 > x0 && s.x0 < x1 && s.y1 > p.y - .4 && s.y0 < p.y + H) { if (s.k === 'Q' && s.n > 0) { w.bump(s); any = true; } else if (s.hp < 100) { w.hit(i, p.form ? 1 : s.k === 'B' ? 1 : 1); any = true; if (s.k === 'B') break; } } }
    w.piles.forEach(function (q) { if (q.st < 3 && q.x > x0 - .6 && q.x < x1 + .4 && Math.abs(q.y - p.y) < 1.2) { w.scoop(q); any = true; } });
    w.foes.forEach(function (e) { if (e.on && !e.fly && e.x > x0 - .5 && e.x < x1 + .4 && e.y > p.y - 1 && e.y < p.y + H + .6 && (e.k !== 'mole' || e.up > .3)) { if (e.k === 'peng' || e.k === 'hog') w.bowl(e, f); else w.launch(e, f); any = true; } });
    w.esh.forEach(function (e) { if (!e.own && e.k !== 'wave' && e.x > x0 - .6 && e.x < x1 + .6 && e.y > p.y - .6 && e.y < p.y + H + 1) { w.deflect(e); any = true; } });
    if (w.boss && w.lock && w.boss.x + w.boss.hw > x0 && w.boss.x - w.boss.hw < x1) { if (w.bossHit(2)) any = true; }
    if (!any && !quiet) w.emit(p.form ? 'scrape' : 'miss', p.x + f * (p.form ? 1.7 : 1.3), p.y);
  };
  /* geworfene Brocken zurueckschlagen */
  P.deflect = function (e) { var b = this.boss, dx, T; e.own = 1; e.l = 3; if (b && this.lock) { dx = b.x - e.x; T = Math.max(.3, Math.abs(dx) / 15); e.vx = dx / T; e.g = 16; e.vy = (b.y + b.h * .5 - e.y) / T + .5 * 16 * T; } else { e.vx = this.p.face * 14; e.vy = 5; } this.emit('kick', e.x, e.y); };
  /* Rundumschlag */
  P.blast = function (x, y, r, dmg) {
    var w = this, i; for (i = w.solids.length - 1; i >= 0; i--) { var s = w.solids[i], dx = clamp(x, s.x0, s.x1) - x, dy = clamp(y, s.y0, s.y1) - y; if (dx * dx + dy * dy < r * r) { if (s.k === 'Q' && s.n > 0 && !s.bump) w.bump(s); else if (s.hp < 100 && !(s.sh > .5)) w.hit(i, dmg); } }
    w.piles.forEach(function (q) { if (q.st < 3 && Math.abs(q.x - x) < r + .4 && Math.abs(q.y + .5 - y) < r) w.scoop(q); });
    w.foes.forEach(function (f) { if (f.on && !f.fly && (f.x - x) * (f.x - x) + (f.y + .6 - y) * (f.y + .6 - y) < (r + .4) * (r + .4) && (f.k !== 'mole' || f.up > .3)) w.launch(f); });
    w.esh.forEach(function (e) { if (!e.own && e.k !== 'wave' && (e.x - x) * (e.x - x) + (e.y - y) * (e.y - y) < (r + .5) * (r + .5)) w.deflect(e); });
    if (w.boss && w.lock && Math.abs(w.boss.x - x) < r + w.boss.hw - .3) w.bossHit(2);
  };
  P.shock = function () { var w = this, p = w.p, i, m = p.mega > 0 ? 2.4 : 1; for (i = w.solids.length - 1; i >= 0; i--) { var s = w.solids[i]; if (Math.abs(s.x - p.x) < 1.7 * m && Math.abs(s.y - p.y) < 1.2 && s.hp < 100) w.hit(i, 2); } w.foes.forEach(function (f) { if (f.on && Math.abs(f.x - p.x) < 2.8 * m && Math.abs(f.y - p.y) < 1.4 && f.k !== 'bee') w.launch(f); }); w.piles.forEach(function (q) { if (Math.abs(q.x - p.x) < 1.4 * m && Math.abs(q.y - p.y) < 1) w.scoop(q); }); };
  P.smash = function () { var w = this, p = w.p, i, hw = 1.5; for (i = w.solids.length - 1; i >= 0; i--) { var s = w.solids[i]; if (s.k !== 'R' && s.k !== 'T' && s.x1 > p.x - hw && s.x0 < p.x + hw && s.y1 > p.y + .1 && s.y0 < p.y + 5) w.breakIt(i); } w.piles.forEach(function (q) { if (q.st < 3 && Math.abs(q.x - p.x) < 1.6 && Math.abs(q.y - p.y) < 1.4 && !q.pop) w.scoop(q); }); if (w.boss && w.lock && Math.abs(w.boss.x - p.x) < w.boss.hw + 1.2 && w.boss.inv <= 0) w.bossHit(3, 1); };
  P.hit = function (i, n) { var s = this.solids[i]; s.hp -= n; if (s.hp <= 0) this.breakIt(i); else { s.sh = 1; this.emit('crack', s.x, s.y + .8); } };
  P.breakIt = function (i) {
    var s = this.solids[i], p = this.p, n, j; this.solids.splice(i, 1);
    if (s.k === 'pk') { this.emit('paket', s.x, s.y + 1); if (!p.form) this.mount(s.x, s.y, 'pk'); else { this.pick.push({ k: !p.mut.gun ? 'G' : !p.mut.arm ? 'A' : !p.mut.jet ? 'J' : 'X', x: s.x, y: s.y + 1.4, vy: 8, vx: 0, t: 0, free: 1 }); for (j = 0; j < 5; j++) this.pop(s.x, s.y + 1.4, j, 5); } return; }
    if (s.k === 'Q') { if (s.n > 0) { this.bump(s); } this.emit('brick', s.x, s.y + .5); return; }
    this.emit(s.k === 'Z' ? 'brick' : s.k === 'c' ? 'crate' : 'rock', s.x, s.y + .5); n = s.k === 'B' ? 5 : s.k === 'Z' ? 1 : s.k === 'c' ? 2 : 3; for (j = 0; j < n; j++) this.pop(s.x, s.y + .7, j, n); if (s.k === 'B') p.happy = .8;
  };
  P.pop = function (x, y, j, n) { this.pops.push({ x: x, y: y, vx: (j - (n - 1) / 2) * 1.5 + .6 * this.p.face, vy: 7.5 + this.rnd() * 2, t: 0, r: j * .2 }); this.got.total++; };
  P.scoop = function (q) { if (q.st > 2) return; q.st++; q.pop = 1; this.emit('sand', q.x, q.y + .5, q.st); if (q.st < 3) { this.pop(q.x, q.y + .8, 0, 2); this.pop(q.x, q.y + .8, 1, 2); } else { if (q.c === 'S') this.stars.push({ x: q.x, y: q.y + 1.6, id: q.id, pop: .5 }); else if (q.c !== 'n') this.pick.push({ k: q.c === 'm' ? (this.p.form ? 'G' : 'K') : q.c, x: q.x, y: q.y + 1.2, vy: 8, vx: 0, t: 0, free: 1 }); else for (var j = 0; j < 5; j++) this.pop(q.x, q.y + .8, j, 5); this.p.happy = 1; this.emit('found', q.x, q.y + 1); } };
  /* Gegner wegfliegen lassen, Kombos zaehlen */
  P.launch = function (f, dir) {
    if (f.fly) return; var p = this.p, n; f.fly = 1e-3; f.slide = 0; f.vx = (dir || (f.x > p.x ? 1 : -1)) * (6 + this.rnd() * 3); f.vy = 10 + this.rnd() * 3;
    p.cb = this.t - p.cbT < 1.5 ? p.cb + 1 : 1; p.cbT = this.t; if (p.cb > 1) this.emit('combo', f.x, f.y + 1.4, p.cb);
    this.emit(f.k === 'roll' ? 'rock' : 'bonk', f.x, f.y + .6, f.k); if (f.k === 'roll') f.on = false; n = 2 + Math.min(6, p.cb); for (var j = 0; j < n; j++) this.pop(f.x, f.y + .7, j, n);
  };
  /* Pinguin / Igel als Bowlingkugel */
  P.bowl = function (f, dir) { if (f.fly) return; f.slide = 3.2; f.vx = dir * 12.5; f.vy = 0; f.dir = dir; f.on = true; this.p.cb = this.t - this.p.cbT < 1.5 ? this.p.cb + 1 : 1; this.p.cbT = this.t; this.emit('kick', f.x, f.y + .5); for (var j = 0; j < 2; j++) this.pop(f.x, f.y + .7, j, 2); };

  /* ================= Treffer, Bagger verlieren und zurueckholen */
  P.hurt = function (fx) {
    var p = this.p, m; if (p.inv > 0 || p.mega > 0 || p.fly > 0 || this.state !== 'play') return; p.sprint = 0;
    if (this.easy) { p.inv = .9; p.vy = 7; p.gr = false; p.on = null; p.vx = (p.x < fx ? -1 : 1) * 4; p.jn = 1; p.full = true; p.happy = .5; this.emit('bonk', p.x, p.y + 1.5, 'self'); return; }
    p.inv = 1.7; p.bl = 1; p.vy = 8; p.gr = false; p.on = null; p.vx = (p.x < fx ? -1 : 1) * 5; p.latch = 0; p.stomp = false; p.dig = 0; p.whirl = 0; p.roll = 0; p.boost = 0; p.jn = 1; p.full = true; p.zip = null;
    if (p.form) { m = p.mut; if (m.gun || m.arm || m.jet) { m.gun = m.arm = m.jet = false; p.lastMut = ''; this.emit('demut', p.x, p.y + 1.5); return; } this.dismount(); return; }
    if (p.helm) { p.helm = false; this.emit('helmoff', p.x, p.y + 2); return; }
    p.ouch = .5; p.hearts--; this.emit('hurt', p.x, p.y + 1.2); if (p.hearts <= 0) this.die();
  };
  P.dismount = function () { var p = this.p, d = p.face; p.form = 0; p.vy = 13; p.vx = -d * 2.5; p.spin = .6; this.rig = { x: p.x, y: p.y, vx: d * 5.4, vy: 5, face: d, t: 0, st: 'run', gr: false, hop: 0 }; this.emit('bye', p.x, p.y + 1); };
  /* Aufsteigen: how = 'pk' (Paket), 'key' (faellt vom Himmel), 'rig' (eingefangen) */
  P.mount = function (x, y, how, mut) { var p = this.p; this.state = 'mount'; this.gt = 0; p.vx = p.vy = 0; p.dig = 0; p.roll = 0; p.zip = null; p.stomp = false; p.spin = 0; p.face = 1; p.ang = 0; this.mt = { x0: p.x, y0: p.y, x1: x, y1: y, rx: x, ry: how === 'key' ? y + 11 : y, how: how, mut: mut, T: how === 'rig' ? .34 : 1.0, air: how === 'key' && !p.gr }; this.rig = null; if (how === 'key') this.emit('call', x, y + 6); };
  P.mountStep = function () {
    var w = this, p = w.p, m = w.mt, t = Math.min(1, w.gt / m.T), u; if (m.how === 'rig') u = t; else u = clamp((t - .45) / .5, 0, 1);
    p.x = m.x0 + (m.x1 - m.x0) * u; p.y = m.y0 + (m.y1 - m.y0) * u + Math.sin(Math.PI * u) * (m.how === 'rig' ? 1.2 : 2.6); p.gr = false;
    if (m.how === 'pk') { m.rx = m.x1; m.ry = m.y1 + Math.sin(Math.PI * Math.min(1, t / .42)) * 2.2; } else if (m.how === 'key') { m.rx = m.x1; m.ry = m.y1 + Math.max(0, 1 - t / .45) * 11; } else { m.rx = m.x1; m.ry = m.y1; } if (m.how !== 'rig' && !m.lnd && t > .44) { m.lnd = 1; w.emit('slam', m.x1, m.y1); }
    if (t >= 1) { p.form = 1; p.bl = 0; p.x = m.x1; p.y = m.y1; p.inv = Math.max(p.inv, 1); p.happy = 1.6; p.jn = 0; p.gr = !m.air; if (m.air) { p.vy = 6; p.jn = 1; p.full = true; } p.squash = .2; w.state = 'play'; w.emit(m.how === 'rig' ? 'remount' : 'bagger', p.x, p.y + 1.5); if (m.mut) w.mutate(m.mut); }
  };
  P.mutate = function (k) {
    var p = this.p, m = p.mut, j; if (k === 'X') { p.mega = 10; this.state = 'morph'; this.gt = 0; p.dig = p.whirl = 0; this.emit('mega', p.x, p.y + 1.5); return; } k = MUT[k] || k;
    if (m[k]) { for (j = 0; j < 8; j++) this.pop(p.x, p.y + 2, j, 8); this.emit('power', p.x, p.y + 1.5, 'n'); return; }
    m[k] = true; p.lastMut = k; p.happy = 1.6; this.state = 'morph'; this.gt = 0; p.dig = p.whirl = 0; this.emit('mutate', p.x, p.y + 1.5, k);
  };
  P.rigStep = function (dt) {
    var w = this, p = w.p, r = w.rig, g, i, s; if (!r) return; r.t += dt;
    if (r.st === 'run') { r.face = r.vx < 0 ? -1 : 1; if (r.t > 2.6) { r.vx *= Math.pow(.15, dt); if (Math.abs(r.vx) < .6) { r.st = 'wait'; r.vx = 0; r.w = 0; } } var gx = w.gh(r.x + r.face * 1.3); if (r.gr && (gx === null || (gx > r.y + .3) || w.solids.some(function (q) { return q.y0 < r.y + 1 && q.y1 > r.y + .2 && Math.abs(q.x - r.x - r.face * 1.4) < .9; }))) { r.vy = 15.5; r.gr = false; } }
    else { r.w += dt; if (r.gr && r.w % 1.4 < dt) { r.vy = 7; r.gr = false; w.emit('honk', r.x, r.y); } if (r.w > 9) { w.emit('poof', r.x, r.y + 1); w.rig = null; return; } }
    r.vy -= G * dt; r.x += r.vx * dt; r.y += r.vy * dt; if (w.lock) { if (r.x < w.boss.x0 + 1.2 || r.x > w.boss.x1 - 1.2) { r.vx *= -1; r.x = clamp(r.x, w.boss.x0 + 1.2, w.boss.x1 - 1.2); } } r.x = clamp(r.x, 2, w.len - 6);
    g = w.gh(r.x); r.gr = false; if (g !== null && r.y <= g && r.y > g - 1.4 && r.vy <= 0) { r.y = g; r.vy = 0; r.gr = true; } else if (g !== null && r.y < g - .6) { r.x -= r.vx * dt * 2; r.vx *= -1; r.y += .1; r.vy = 9; }
    for (i = 0; i < w.solids.length; i++) { s = w.solids[i]; if (s.x1 > r.x - .5 && s.x0 < r.x + .5 && r.y < s.y1 && r.y > s.y1 - .6 && r.vy <= 0) { r.y = s.y1; r.vy = 0; r.gr = true; } }
    for (i = 0; i < w.plats.length; i++) { s = w.plats[i]; if (s.x1 > r.x && s.x0 < r.x && r.y < s.y + .05 && r.y > s.y - .5 && r.vy <= 0) { r.y = s.y; r.vy = 0; r.gr = true; } }
    if (r.y < w.pitLow(r.x) - 2.5) { w.emit('splash', r.x, r.y + 1); w.rig = null; return; }
    if (!p.form && r.t > .55 && Math.abs(r.x - p.x) < 1.25 && p.y < r.y + 2.4 && p.y > r.y - 1.2) w.mount(r.x, r.y, 'rig');
  };
  P.die = function () { this.state = 'dead'; this.gt = 0; this.p.vy = 11; this.p.ouch = 2; this.emit('die', this.p.x, this.p.y); };
  P.respawn = function () {
    var p = this.p, b = this.boss; p.hearts = 3; p.x = this.cp; p.y = this.gh(p.x) + 6; p.vx = p.vy = 0; p.gr = false; p.inv = 2; p.latch = 0; p.face = 1; p.dig = 0; p.stomp = false; p.ouch = 0; p.zip = null; this.cut = true;
    if (b && this.lock && b.st !== 'dead') { this.lock = false; b.st = 'wait'; b.t = 0; b.hp = b.max; b.x = b.x1 - 6.5; b.y = this.gh(b.x); b.up = b.k === 'king' ? 0 : 1; b.r = 0; b.vul = false; this.esh = []; this.emit('bossoff', b.x, b.y); }
    this.state = 'rescue'; this.rs = { x0: p.x, y0: p.y, x1: p.x, y1: this.gh(p.x), t: 0, T: 1.4, up: 0 }; this.emit('respawn', p.x, p.y);
  };
  P.fall = function () {
    var p = this.p, tx, q = null, i; for (i = 0; i < this.L.pits.length; i++) if (p.x > this.L.pits[i][0] - 1.5 && p.x < this.L.pits[i][1] + 1.5) q = this.L.pits[i];
    this.emit('splash', p.x, (q ? q[2] : p.y) - 1.2); p.stomp = false; p.dig = 0; p.latch = 0; p.roll = p.boost = p.whirl = p.sprint = 0;
    if (!this.easy) { if (p.helm) p.helm = false; else p.hearts--; if (p.hearts <= 0) { this.die(); return; } }
    tx = this.easy && q ? q[1] + 1.4 : q && p.safe > q[0] ? q[0] - 1.4 : p.safe; if (this.gh(tx) === null) tx = q ? q[0] - 1.4 : p.safe;
    this.state = 'rescue'; this.rs = { x0: p.x, y0: p.y, x1: tx, y1: this.gh(tx), t: 0, T: this.easy ? 1.8 : 1.5, up: 3.2 }; p.vx = p.vy = 0; p.gr = false; p.on = null; this.emit('balloon', p.x, p.y);
  };
  P.rescueStep = function (dt) {
    var p = this.p, r = this.rs; r.t += dt; var t = Math.min(1, r.t / r.T), e = t * t * (3 - 2 * t), my = Math.max(r.y0, r.y1) + r.up; p.x = r.x0 + (r.x1 - r.x0) * clamp((e - .2) / .65, 0, 1);
    p.y = r.up ? (e < .45 ? r.y0 + (my - r.y0) * (e / .45) : my + (r.y1 - my) * ((e - .45) / .55)) : r.y0 + (r.y1 - r.y0) * e; p.face = 1; p.ang *= .9; p.vy = 0; if (t >= 1) { p.y = r.y1; p.gr = true; p.gt = true; p.inv = 1.4; p.bl = 1; p.vx = 0; p.jn = 0; this.state = 'play'; p.safe = p.x; this.emit('land', p.x, p.y, 5); }
  };

  /* ================= Geraete: Seilbahn, Kanone, Turbo, Rohre */
  P.gadgets = function (I) {
    var w = this, p = w.p, HT = p.mega > 0 ? 2.7 : w.ht(), i, z, small = function () { if (p.mega > 0) { p.mega = 0; w.emit('shrink', p.x, p.y + 1.5); } };
    for (i = 0; i < w.zips.length; i++) { z = w.zips[i]; if (z.act) continue; if (z.s > 0) { z.s = Math.max(0, z.s - .02); continue; } if (Math.abs(z.x - p.x) < .65 && Math.abs(z.y - .75 - p.y - HT) < (p.gr ? .9 : 1.3) && p.vy < 9) { small(); p.zip = z; z.act = true; z.s = 0; z.v = Math.max(3.5, Math.abs(p.vx)); p.stomp = false; p.dig = p.roll = 0; p.vy = 0; p.gr = false; p.on = null; p.spin = 0; w.emit('zip', p.x, p.y + HT); return; } }
    for (i = 0; i < w.kans.length; i++) { z = w.kans[i]; if (z.lock > 0) { z.lock -= 1 / 60; continue; } if (Math.abs(z.x - p.x) < .8 && p.y > z.y - .3 && p.y < z.y + 1.4) { small(); w.state = 'kan'; w.kan = z; w.gt = 0; p.vx = p.vy = 0; p.dig = p.roll = 0; p.stomp = false; w.emit('kin', z.x, z.y + 1); return; } }
    for (i = 0; i < w.turbos.length; i++) { z = w.turbos[i]; if (Math.abs(z.x - p.x) < 1.2 && p.gr && Math.abs(p.y - z.y) < .6 && p.boost < .9) { p.boost = 1.25; p.face = 1; p.vx = Math.max(p.vx, 12); p.roll = 0; w.emit('turbo', p.x, p.y); } }
    if (w.easy && p.gr && !p.mega) for (i = 0; i < w.solids.length; i++) { z = w.solids[i]; if (z.k === 'R' && z.to !== 'back' && z.x0 > p.x && z.x0 - p.x < w.hw() + .12 && Math.abs(z.y0 - p.y) < .5) { w.state = 'pipe'; w.gt = 0; w.pp = { s: z, y: z.y1, n: 0, x0: p.x, y0: p.y, h: .4 }; p.vx = 0; p.dig = p.whirl = 0; w.emit('jump', p.x, p.y); return; } }
    if (p.gr && p.onS && p.onS.k === 'R' && p.onS.to !== 'back' && p.mega <= 0 && (I.down || w.easy || p.stomp)) { w.state = 'pipe'; w.gt = 0; w.pp = { s: p.onS, y: p.y, n: 0 }; p.vx = 0; p.dig = 0; w.emit('pipe', p.x, p.y); }
  };
  P.zipStep = function (dt, I) {
    var w = this, p = w.p, z = p.zip, L = Math.sqrt(z.dx * z.dx + z.dy * z.dy); z.v = Math.min(w.easy ? 9 : 12.5, z.v + 11 * dt); z.s += z.v * dt / L; p.x = z.x + z.dx * z.s; p.y = z.y + z.dy * z.s - Math.sin(Math.PI * Math.min(1, z.s)) * .5 - .75 - w.ht(); p.vx = z.v; p.face = 1; p.gr = false; p.ang *= .9;
    if (z.s >= 1 || (I.jump && z.s > .12 && !w.easy)) { p.zip = null; z.act = false; z.s = Math.min(1, z.s); p.vy = 10.5; p.jn = 1; p.full = true; p.spin = .55; p.boost = .35; w.emit('jump2', p.x, p.y); }
  };
  P.kanStep = function (dt, I) {
    var w = this, p = w.p, k = w.kan, g = 22, T, vy = 19; w.gt += dt; p.x = k.x; p.y = k.y + .5; k.sq = Math.min(1, w.gt / .7); var ta = Math.atan2(vy, k.dx / 1.6); k.ang += (ta - k.ang) * Math.min(1, dt * 9);
    if (w.gt > .95 || (I.jump && w.gt > .35)) { vy = Math.max(vy, Math.sqrt(2 * g * (Math.max(0, k.dh) + 2.2))); T = (vy + Math.sqrt(Math.max(0, vy * vy - 2 * g * (k.dh - .5)))) / g; k.sq = 0; k.lock = 3; k.kick = 1; w.state = 'play'; p.fly = T; p.f0 = T; p.x0 = k.x; p.y0 = k.y + .5; p.x1 = k.x + k.dx; p.vx = k.dx / T; p.vy = vy; p.face = 1; p.gr = false; p.spin = 0; w.emit('launch', k.x + 1, k.y + 1.8); }
  };
  P.flyStep = function (dt) { var p = this.p, t; p.fly -= dt; t = p.f0 - p.fly; p.x = p.x0 + p.vx * t; p.vy -= 22 * dt; p.y += p.vy * dt; var g = this.gh(p.x); if (p.fly <= 0 || (p.vy < 0 && g !== null && p.y <= g && t > p.f0 * .6)) { p.fly = 0; p.boost = .5; if (g !== null) p.y = Math.max(p.y, g); p.jn = 1; p.full = true; p.happy = 1; } };
  P.pipeStep = function (dt) {
    var w = this, p = w.p, q = w.pp, B = w.L.bonus, s; w.gt += dt; p.ang = 0;
    if (q.h) { var u = Math.min(1, w.gt / q.h); p.x = q.x0 + (q.s.x - q.x0) * u; p.y = q.y0 + (q.y - q.y0) * u + Math.sin(Math.PI * u) * 1.3; if (u >= 1) { q.h = 0; w.gt = 0; w.emit('pipe', p.x, p.y); } return; }
    p.x += (q.s.x - p.x) * .3;
    if (!q.n) { p.y = q.y - w.gt * w.ht() * 1.7; if (w.gt > .55) { q.n = 1; w.gt = 0; w.cut = true; if (q.s.to === 'in' && B) { p.x = B[0] + 3; p.y = w.gh(p.x) + 7; p.vy = 0; p.gr = false; p.jn = 1; p.full = true; p.face = 1; p.safe = p.x; w.state = 'play'; w.emit('bonus', p.x, p.y); return; } s = w.solids.filter(function (o) { return o.k === 'R' && o.to === 'back'; })[0]; q.s = s; q.y = s.y1; p.x = s.x; p.y = s.y1 - w.ht(); w.emit('pipe', s.x, s.y1); } return; }
    p.y = q.y - w.ht() * Math.max(0, 1 - w.gt / .5); if (w.gt > .5) { p.y = q.y; p.gr = true; p.vy = 0; p.latch = 0; p.safe = p.x; w.state = 'play'; if (w.easy) { p.vy = 12; p.gr = false; p.jn = 1; p.full = true; } }
  };

  /* ================= Einsammeln */
  P.collect = function (dt) {
    var w = this, p = w.p, i, o, HT = w.ht(), hw = w.hw(), cy = p.y + HT / 2, d, e, l, v;
    for (i = w.nuts.length - 1; i >= 0; i--) { o = w.nuts[i]; d = o.x - p.x; if (d > 7 || d < -7) continue; e = o.y + .35 - cy; if ((p.mag > 0 || p.fly > 0) && d * d + e * e < (p.fly > 0 ? 7 : 26)) o.m = 1; if (o.m) { l = Math.sqrt(d * d + e * e) + .01; v = Math.min(l, 17 * dt); o.x -= d / l * v; o.y -= e / l * v; } if (Math.abs(d) < hw + .45 && Math.abs(e) < HT / 2 + .35) { w.nuts.splice(i, 1); w.got.nuts++; w.emit('nut', o.x, o.y + .3); } }
    for (i = w.pops.length - 1; i >= 0; i--) { o = w.pops[i]; o.t += dt; o.vy -= 22 * dt; if (o.t > .55) { d = p.x - o.x; e = cy - o.y; l = Math.sqrt(d * d + e * e) + .01; v = 13 + Math.max(0, o.t - 1) * 12; o.vx = d / l * v; o.vy = e / l * v; } o.x += o.vx * dt; o.y += o.vy * dt; if (o.t > .35 && Math.abs(o.x - p.x) < .9 && Math.abs(o.y - cy) < 1.5) { w.pops.splice(i, 1); w.got.nuts++; w.emit('nut', o.x, o.y); } }
    for (i = w.stars.length - 1; i >= 0; i--) { o = w.stars[i]; if (o.pop > 0) { o.pop -= dt; if (o.vy) { o.y += o.vy * dt; o.vy -= 14 * dt; } continue; } if (Math.abs(o.x - p.x) < hw + .65 && o.y + .5 > p.y - .3 && o.y + .3 < p.y + HT + .5) { w.stars.splice(i, 1); w.got.stars++; w.starGot[o.id] = true; p.happy = 1.6; w.emit('star', o.x, o.y + .5); } else if (o.pop !== undefined) { o.x += (p.x - o.x) * dt * 4; o.y += (p.y + .6 - o.y) * dt * 4; } }
    for (i = w.pick.length - 1; i >= 0; i--) {
      o = w.pick[i]; if (o.free) { o.t += dt; if (o.t < .5) { o.vy -= 20 * dt; o.x += (o.vx || 0) * dt; o.y += o.vy * dt; } else { d = p.x - o.x; e = p.y + .7 - o.y; l = Math.sqrt(d * d + e * e) + .01; v = Math.min(l, (4 + o.t * 8) * dt); o.x += d / l * v; o.y += e / l * v; } if (o.t < .35) continue; }
      if (o.fall) { d = w.gh(o.x) || 0; if (o.y > d + .8) o.y -= 2.4 * dt; else o.fall = 0; }
      if (w.state === 'play' && Math.abs(o.x - p.x) < hw + .55 && o.y + .5 > p.y && o.y < p.y + HT + .1) { w.pick.splice(i, 1); w.take(o); }
    }
    w.lights.forEach(function (l) { if (!l.on && p.x > l.x - .3 && p.gr && p.x < w.len) { l.on = true; w.cp = l.x; w.emit('check', l.x, l.y + 2); } });
    w.solids.forEach(function (s) { if (s.sq > 0) s.sq = Math.max(0, s.sq - dt * 3); if (s.sh > 0) s.sh = Math.max(0, s.sh - dt * 4); if (s.bump) s.bump = Math.abs(s.bump) < dt * 5 ? 0 : s.bump - sgn(s.bump) * dt * 5; }); w.plats.forEach(function (s) { if (s.dip) s.dip = Math.max(0, s.dip - dt * .5); }); w.piles.forEach(function (q) { if (q.pop > 0) q.pop = Math.max(0, q.pop - dt * 4); }); w.kans.forEach(function (k) { if (k.kick > 0) k.kick = Math.max(0, k.kick - dt * 3); });
  };
  P.take = function (o) {
    var w = this, p = w.p, k = o.k, j; p.happy = 1.2;
    if (k === 'H') { if (p.hearts < 5) p.hearts++; } else if (k === 'U') p.helm = true; else if (k === 'M') p.mag = 14;
    else if (k === 'K') { if (p.form) { for (j = 0; j < 8; j++) w.pop(p.x, p.y + 2, j, 8); w.emit('power', o.x, o.y + .5, 'n'); } else { w.emit('key', o.x, o.y); w.mount(p.x, p.y, 'key'); } return; }
    else { if (p.form) w.mutate(k); else { w.emit('key', o.x, o.y); w.mount(p.x, p.y, 'key', k); } return; }
    w.emit('power', o.x, o.y + .5, k);
  };

  /* ================= Geschosse */
  P.shotStep = function (dt) {
    var w = this, p = w.p, i, j, o, g, s, hit;
    for (i = w.shots.length - 1; i >= 0; i--) {
      o = w.shots[i]; o.t += dt; o.vy -= 14 * dt; o.x += o.vx * dt; o.y += o.vy * dt; o.r += dt * 14; hit = o.t > 1.5; g = w.gh(o.x);
      if (g !== null && o.y < g + .25) { if (o.y < g - .7) hit = true; else { o.y = g + .25; o.vy = Math.abs(o.vy) * .5 + 3.6; o.b++; } }
      for (j = w.solids.length - 1; j >= 0 && !hit; j--) { s = w.solids[j]; if (o.x > s.x0 - .2 && o.x < s.x1 + .2 && o.y > s.y0 - .15 && o.y < s.y1 + .15) { hit = true; if (s.k === 'Q' && s.n > 0) w.bump(s); else if (s.hp < 100) w.hit(j, 1); } }
      for (j = 0; j < w.piles.length && !hit; j++) { s = w.piles[j]; if (s.st < 3 && Math.abs(s.x - o.x) < .7 && o.y < s.y + 1 && o.y > s.y - .2) { hit = true; w.scoop(s); } }
      for (j = 0; j < w.foes.length && !hit; j++) { s = w.foes[j]; if (s.on && !s.fly && !(s.k === 'roll' && !s.child) && (s.k !== 'mole' || s.up > .3) && Math.abs(s.x - o.x) < .8 && o.y > s.y - .2 && o.y < s.y + 1.5) { hit = true; w.launch(s, sgn(o.vx)); } }
      for (j = 0; j < w.esh.length && !hit; j++) { s = w.esh[j]; if (!s.own && s.k !== 'wave' && Math.abs(s.x - o.x) < .8 && Math.abs(s.y - o.y) < .8) { hit = true; w.esh.splice(j, 1); w.emit('thud', s.x, s.y); } }
      if (!hit && w.boss && w.lock && w.boss.st !== 'dead' && w.boss.up > .4 && Math.abs(w.boss.x - o.x) < w.boss.hw && o.y < w.boss.y + w.boss.h * w.boss.up && o.y > w.boss.y) { hit = true; w.bossHit(1, 0, true); }
      if (hit) { w.shots.splice(i, 1); w.emit('puff', o.x, o.y); }
    }
    for (i = w.esh.length - 1; i >= 0; i--) {
      o = w.esh[i]; o.l -= dt; o.vy -= (o.g || 0) * dt; o.x += o.vx * dt; o.y += o.vy * dt; o.a = (o.a || 0) + dt * 6 * (o.vx < 0 ? 1 : -1); g = w.gh(o.x); hit = o.l <= 0;
      if (o.k === 'wave') { if (g === null || (w.lock && (o.x < w.boss.x0 || o.x > w.boss.x1))) hit = true; else o.y = g; } else if (g !== null && o.y < g + .2 && o.vy < 0) { hit = true; w.emit(o.k === 'rock' ? 'rock' : 'thud', o.x, g + .2); }
      if (!hit && o.own) { if (w.boss && w.lock && Math.abs(w.boss.x - o.x) < w.boss.hw + .3 && o.y < w.boss.y + w.boss.h + .4) { hit = true; w.bossHit(2, 1); } }
      else if (!hit && w.state === 'play' && Math.abs(o.x - p.x) < o.r + w.hw() * .8 && o.y + o.r > p.y + .05 && o.y - o.r < p.y + w.ht() * .92) { if (o.k === 'wave' ? p.gr : true) { w.hurt(o.x); hit = o.k !== 'wave'; } }
      if (hit) w.esh.splice(i, 1);
    }
  };

  /* ================= Gegner */
  P.foeStep = function (dt) {
    var w = this, p = w.p, i, k, g, HT = w.ht(), PHW = w.hw() * .85;
    w.solids.forEach(function (s) { if (s.k !== 'bg' || Math.abs(s.x - p.x) > 18 || Math.abs(s.x - p.x) < 2.5) return; s.c -= dt; if (s.c <= 0) { s.c = s.T; var d = p.x < s.x ? -1 : 1; w.foes.push({ k: 'bill', x: s.x + d * .7, y: s.y + .85, on: true, t: 0, dir: d, vx: d * (w.easy ? 3.6 : 6), vy: 0, r: 0, fly: 0, up: 1, slide: 0, life: 6, a: [] }); s.sh = .6; w.emit('billshot', s.x + d, s.y + 1.3); } });
    for (i = w.foes.length - 1; i >= 0; i--) {
      var f = w.foes[i]; f.t += dt;
      if (f.k === 'roll' && !f.child) { if (Math.abs(f.x - p.x) < 24 && p.x < f.x - 2) { f.c = (f.c === undefined ? 1.2 : f.c) - dt; if (f.c <= 0) { f.c = f.a[0]; w.foes.push({ k: 'roll', child: 1, x: f.bx, y: f.by + 2, on: true, t: 0, vx: w.easy ? -2.6 : -4.2, vy: 0, r: 0, fly: 0, up: 1, slide: 0, life: 14 }); } } continue; }
      if (f.fly) { f.fly += dt; f.vy -= 26 * dt; f.x += f.vx * dt; f.y += f.vy * dt; f.r += dt * 11; if (f.fly > 2) w.foes.splice(i, 1); continue; }
      if (Math.abs(f.x - p.x) > 26) { if (f.child || f.k === 'bill' || f.slide) w.foes.splice(i, 1); continue; }
      var hw = .55, h0 = 0, h1 = 1.1;
      if (f.slide) {   /* Bowlingkugel */
        f.slide -= dt; f.x += f.vx * dt; f.r += dt * 14 * sgn(f.vx); f.vy -= 30 * dt; f.y += f.vy * dt; g = w.gh(f.x); if (g !== null && f.y < g) { if (f.y < g - .7) { f.vx *= -1; f.x += f.vx * dt * 2; w.emit('thud', f.x, f.y + .5); } else { f.y = g; f.vy = 0; } }
        for (k = w.solids.length - 1; k >= 0; k--) { var s = w.solids[k]; if (f.x > s.x0 - .45 && f.x < s.x1 + .45 && f.y < s.y1 - .1 && f.y + .8 > s.y0) { if (s.hp < 100) w.hit(k, 2); else { f.vx = Math.abs(f.vx) * (f.x < s.x ? -1 : 1); f.x += f.vx * dt; w.emit('thud', f.x, f.y + .5); } break; } }
        for (k = 0; k < w.foes.length; k++) { var o = w.foes[k]; if (o !== f && o.on && !o.fly && !o.slide && Math.abs(o.x - f.x) < 1 && Math.abs(o.y - f.y) < 1.3 && !(o.k === 'roll' && !o.child) && (o.k !== 'mole' || o.up > .2)) w.launch(o, sgn(f.vx)); }
        if (w.boss && w.lock && Math.abs(w.boss.x - f.x) < w.boss.hw) { w.bossHit(2, 1); f.slide = 0; } if (f.slide <= 0) { f.slide = 0; w.launch(f, sgn(f.vx)); } continue;
      }
      if (f.k === 'mole') { var c = f.t % 4; f.up = c < 1.5 ? 0 : c < 1.75 ? (c - 1.5) * 4 : c < 3.7 ? 1 : (4 - c) / .3; if (c >= 1.5 && c - dt < 1.5 && Math.abs(f.x - p.x) < 11) w.emit('mole', f.x, f.y); if (f.up < .4) continue; hw = .5; h1 = 1.5 * f.up; }
      else if (f.k === 'hog' || f.k === 'peng' || f.k === 'robo') {
        var sp = f.k === 'hog' ? 1.2 : f.k === 'robo' ? 2.2 : 2; f.x += f.dir * sp * dt; if (f.x < f.bx - f.a[0]) { f.x = f.bx - f.a[0]; f.dir = 1; } if (f.x > f.bx + f.a[0]) { f.x = f.bx + f.a[0]; f.dir = -1; } g = w.gh(f.x);
        if (f.k === 'robo') { f.vy -= 30 * dt; f.y += f.vy * dt; if (g !== null && f.y <= g) { f.y = g; f.vy = 0; if (Math.abs(f.x - p.x) < 6 && f.t % 1.8 < dt) { f.vy = 9; f.dir = p.x < f.x ? -1 : 1; } } h1 = 1.4; } else if (g !== null) f.y = g; if (f.k === 'peng') h1 = 1.35;
      }
      else if (f.k === 'bee') { var ox = f.x; f.x = f.bx + Math.sin(f.t * .9) * f.a[0]; f.y = f.by + Math.sin(f.t * 2.3) * f.a[1]; f.dir = f.x > ox ? 1 : -1; hw = .5; h0 = .1; }
      else if (f.k === 'bill') { f.x += f.vx * dt; f.life -= dt; hw = .6; h1 = .95; g = w.gh(f.x); if (f.life <= 0 || (g !== null && g > f.y + .5)) { w.emit('puff', f.x, f.y + .4); w.foes.splice(i, 1); continue; } }
      else if (f.k === 'roll') { f.life -= dt; f.vy -= 30 * dt; f.x += f.vx * dt; f.y += f.vy * dt; f.r -= f.vx * dt / .72; g = w.gh(f.x); if (g !== null && f.y < g) { if (f.vy < -6) w.emit('thud', f.x, g); f.y = g; f.vy = f.vy < -5 ? -f.vy * .3 : 0; } var wl = w.L.walls; for (k = 0; k < wl.length; k++) if (wl[k].dir < 0 && f.y + .3 < wl[k].top && Math.abs(f.x - .7 - wl[k].x) < .1) f.life = 0; if (f.y < w.pitLow(f.x) - 3) f.life = -9; if (f.life <= 0) { if (f.life > -5) w.emit('rock', f.x, f.y + .6); w.foes.splice(i, 1); continue; } h1 = 1.4; }
      if (w.state !== 'play') continue;
      if (Math.abs(f.x - p.x) < hw + PHW && f.y + h1 > p.y && f.y + h0 < p.y + HT * .93) {
        var above = p.vy < -.5 && p.py > f.y + h1 * .5;
        if (p.mega > 0 || p.stomp || p.roll > 0 || p.boost > 0 || p.fly > 0 || p.zip) w.launch(f, p.face);
        else if (above && f.k !== 'roll' && (f.k !== 'hog' || p.form)) { if (f.k === 'peng') w.bowl(f, p.face); else w.launch(f); p.vy = 12.5; p.gr = false; p.jn = 1; p.full = true; p.happy = .6; }
        else if (w.easy) { if (f.k === 'peng') w.bowl(f, p.face); else w.launch(f, p.face); p.happy = .6; } else { w.hurt(f.x); if (above) p.vy = 11; }
      }
    }
  };
  P.coneStep = function (dt) { var w = this, p = w.p; w.cones.forEach(function (c) { if (!c.hit) { if (Math.abs(c.x - p.x) < w.hw() + .25 && Math.abs(c.y - p.y) < .9) { c.hit = 1e-3; c.vx = p.vx * 1.5 + p.face * 1.5; c.vy = 7 + w.rnd() * 4; c.vr = p.face * (6 + w.rnd() * 6); w.emit('cone', c.x, c.y + .5); w.pop(c.x, c.y + .6, 0, 1); } } else if (c.hit < 6) { c.hit += dt; c.vy -= 26 * dt; c.x += c.vx * dt; c.y += c.vy * dt; c.r += c.vr * dt; var g = w.gh(c.x); if (g !== null && c.y < g && c.vy < 0 && c.y > g - 1) { c.y = g; c.vy = -c.vy * .45; c.vx *= .6; c.vr *= .5; if (Math.abs(c.vy) < 1.2) { c.vy = 0; } } } }); };

  /* ================= Bosse. vul = verwundbar, up = Sichtbarkeit (Maulwurf) */
  P.bossGo = function (st) { var b = this.boss; b.st = st; b.t = 0; b.did = 0; };
  P.bossHit = function (n, force, shot) {
    var w = this, b = w.boss, j; if (!b || b.st === 'dead' || b.st === 'wait' || b.st === 'intro' || b.inv > 0) return false; if (!b.vul && !force) { if (!b.kl || w.t - b.kl > .3) { b.kl = w.t; w.emit('kling', b.x, b.y + b.h * .7); } return false; }
    b.hp -= n; b.inv = shot ? .16 : .75; b.hit = 1; w.emit('bosshit', b.x, b.y + b.h * .7, n); for (j = 0; j < 3 + n; j++) w.pop(b.x, b.y + b.h, j, 3 + n);
    if (b.hp <= 0) { b.hp = 0; w.bossGo('dead'); b.vul = false; w.esh = []; w.slow = 1.1; w.p.inv = 6; w.p.bl = 0; w.emit('bossdead', b.x, b.y + b.h * .5); } else if (!shot) { if (b.k === 'king') w.bossGo('ouch'); else if (b.k === 'walze' && b.t < 1.6) b.t = 1.6; else if (b.k === 'golem' && b.st === 'tired' && b.t < 1.4) b.t = 1.4; else if (b.k === 'rost' && b.st === 'steam' && b.t < 1.4) b.t = 1.4; } return true;
  };
  P.easyBoss = function (I, b) { var p = this.p, d = b.x - p.x, a = Math.abs(d), r = b.hw + (p.mut.gun ? 7 : 1.5); if (b.st === 'dead') return b.t > 1.5 ? 1 : 0; if (b.vul) { if (a < r) { if (p.gr && !p.dig && !p.whirl && p.cool <= 0 && b.inv <= 0) { p.face = sgn(d); I.dig = true; } return a < b.hw + .9 ? 0 : sgn(d) * .4; } return sgn(d); } if (a < 4.5 && !(p.x < b.x0 + 2 || p.x > b.x1 - 2)) return -sgn(d) * .8; return 0; };
  P.throwAt = function (k, x, y, tx, ty, T, r, g) { g = g || 20; this.esh.push({ k: k, x: x, y: y, vx: (tx - x) / T, vy: (ty - y) / T + .5 * g * T, g: g, r: r, l: 6, a: 0 }); };
  P.bossStep = function (dt) {
    var w = this, p = w.p, b = w.boss, i, g, d, fast, tough; if (!b) return; b.t += dt; if (b.inv > 0) b.inv -= dt; if (b.hit > 0) b.hit = Math.max(0, b.hit - dt * 3);
    if (b.st === 'wait') { if (p.x > b.x0 + 3 && p.x < b.x1 && p.gr) { w.lock = true; w.cp = b.x0 - 2.5; w.bossGo('intro'); p.latch = 0; w.helpT = 6; w.emit('boss', b.x, b.y, b.k); } return; }
    if (b.st === 'intro') { b.up = b.k === 'king' ? clamp((b.t - .5) * 3, 0, 1) : 1; if (b.t > 2) w.bossGo({ king: 'down', walze: 'rev', golem: 'crouch', rost: 'drive' }[b.k]); return; }
    if (b.st === 'dead') {
      if (b.k === 'king') b.up = Math.max(0, 1 - Math.max(0, b.t - .6) * 1.2); if (b.t < 1.4 && Math.floor(b.t * 7) !== Math.floor((b.t - dt) * 7)) { w.emit('bossboom', b.x + (w.rnd() - .5) * 2.4, b.y + w.rnd() * b.h); w.pop(b.x, b.y + b.h * .6, 0, 1); w.pop(b.x, b.y + b.h * .6, 2, 3); }
      if (b.k === 'rost' && b.t > 2) { b.x += dt * Math.min(9, (b.t - 2) * 5); } if (b.t > 1.5 && w.lock) { w.lock = false; w.emit('bossend', b.x, b.y, b.k); p.happy = 2; p.inv = Math.min(p.inv, .5); } return;
    }
    fast = b.hp <= b.max / 2 ? 1 : 0; tough = w.easy ? .6 : 1; d = p.x - b.x;
    /* Nachschub: zu Fuss kommt ein Schluessel am Fallschirm, sonst ein Kanister */
    w.helpT -= dt; if (w.helpT <= 0 && !w.pick.length && !w.rig) { w.helpT = 15; if (!p.form || !w.anyMut()) w.pick.push({ k: p.form ? 'GAJ'.charAt(Math.floor(w.rnd() * 3)) : 'K', x: clamp(p.x + (p.x > (b.x0 + b.x1) / 2 ? -5 : 5), b.x0 + 2, b.x1 - 2), y: b.y + 8, fall: 1 }); }
    if (b.k === 'king') {
      if (b.st === 'down') { b.up = Math.max(0, b.up - dt * 5); b.vul = false; if (!b.did && b.t > .25) { b.did = 1; b.x = clamp(p.x + p.vx * .35 + (w.rnd() - .5) * 5, b.x0 + 2, b.x1 - 2); b.y = w.gh(b.x); } if (b.did && Math.floor(b.t * 9) !== Math.floor((b.t - dt) * 9)) w.emit('rumble', b.x, b.y); if (b.t > (fast ? .95 : 1.3)) { w.bossGo('up'); w.emit('mole', b.x, b.y); w.emit('slam', b.x, b.y); } }
      else if (b.st === 'up') { b.up = Math.min(1, b.up + dt * 6); b.vul = b.up > .5; i = fast ? 4 : 3; if (b.did < i && b.t > .55 + b.did * .5) { b.did++; w.throwAt('clod', b.x, b.y + 3, p.x + p.vx * .5 * tough + (b.did - 2) * 1.6, p.y + .5, .85 + w.rnd() * .25, .38); w.emit('throw', b.x, b.y + 3); } if (b.t > (fast ? 2.8 : 3)) w.bossGo('down'); }
      else if (b.st === 'ouch') { b.vul = false; if (b.t > .8) w.bossGo('down'); }
    } else if (b.k === 'walze') {
      if (b.st === 'rev') { b.vul = false; b.dir = d < 0 ? -1 : 1; if (Math.floor(b.t * 10) !== Math.floor((b.t - dt) * 10)) w.emit('smoke', b.x + b.dir * -1.4, b.y + 3.4); if (b.t > (fast ? .8 : 1.15)) { w.bossGo('go'); w.emit('revgo', b.x, b.y); } }
      else if (b.st === 'go') { b.x += b.dir * (fast ? 12.5 : 10) * tough * dt; b.r += b.dir * dt * 9; if (b.x < b.x0 + 2.2 || b.x > b.x1 - 2.2) { b.x = clamp(b.x, b.x0 + 2.2, b.x1 - 2.2); w.bossGo('dizzy'); w.emit('crash', b.x + b.dir * 2, b.y + 1.5); for (i = 0; i < (fast ? 5 : 3); i++) w.esh.push({ k: 'rock', x: b.x0 + 2.5 + w.rnd() * (b.x1 - b.x0 - 5), y: b.y + 11 + i * 2.2, vx: 0, vy: 0, g: 13, r: .5, l: 6, a: 0 }); } }
      else { b.vul = true; if (b.t > 3) w.bossGo('rev'); }
    } else if (b.k === 'golem') {
      if (b.st === 'crouch') { b.vul = false; b.sq = Math.min(1, b.t / .5); if (b.t > (fast ? .45 : .65)) { b.n++; if (b.n % 3 === 0) { w.bossGo('throw'); } else { w.bossGo('leap'); b.vy = 17; b.vx = clamp(d, -9, 9) / 1.13; w.emit('jump', b.x, b.y); } b.sq = 0; } }
      else if (b.st === 'leap') { b.vy -= 30 * dt; b.y += b.vy * dt; b.x = clamp(b.x + b.vx * dt, b.x0 + 1.5, b.x1 - 1.5); g = w.gh(b.x); if (b.y <= g && b.vy < 0) { b.y = g; b.vy = 0; w.emit('quake', b.x, b.y); for (i = -1; i < 2; i += 2) w.esh.push({ k: 'wave', x: b.x + i * 1.2, y: g, vx: i * 7 * tough, vy: 0, g: 0, r: .4, l: 2.2 }); w.bossGo('tired'); } }
      else if (b.st === 'throw') { if (b.did < (fast ? 3 : 2) && b.t > .3 + b.did * .45) { b.did++; w.throwAt('rock', b.x, b.y + 3.4, p.x + (b.did - 1.5) * 2.5, p.y, 1.05, .5); w.emit('throw', b.x, b.y + 3); } if (b.t > 1.7) w.bossGo('tired'); }
      else { b.vul = true; if (b.t > (fast ? 1.9 : 2.4)) w.bossGo('crouch'); }
    } else if (b.k === 'rost') {
      b.r += dt * (b.st === 'drive' ? 9 : 2);
      if (b.st === 'drive') { b.vul = false; b.dir = b.t < .1 ? (d < 0 ? -1 : 1) : b.dir; if (Math.abs(d) > 1 && b.t % .8 < dt) b.dir = d < 0 ? -1 : 1; b.x = clamp(b.x + b.dir * (fast ? 5.6 : 4.2) * tough * dt, b.x0 + 2, b.x1 - 2); if (b.t > 2.4) w.bossGo('volley'); }
      else if (b.st === 'volley') { b.vul = false; b.dir = d < 0 ? -1 : 1; if (b.did < (fast ? 4 : 3) && b.t > .5 + b.did * .45) { b.did++; for (i = 0; i < (fast ? 3 : 2); i++) w.throwAt('clod', b.x + b.dir * 1.5, b.y + 2.6, p.x + (i - .5) * 3, p.y + .4, .9 + i * .16, .36); w.emit('shoot', b.x + b.dir * 1.8, b.y + 2.8); } if (b.t > 2.4) { w.bossGo('leap'); b.vy = 19; b.vx = clamp(d, -11, 11) / 1.26; w.emit('jump', b.x, b.y); } }
      else if (b.st === 'leap') { b.vy -= 30 * dt; b.y += b.vy * dt; b.x = clamp(b.x + b.vx * dt, b.x0 + 2, b.x1 - 2); g = w.gh(b.x); if (b.y <= g && b.vy < 0) { b.y = g; b.vy = 0; w.emit('quake', b.x, b.y); for (i = -1; i < 2; i += 2) w.esh.push({ k: 'wave', x: b.x + i * 1.6, y: g, vx: i * 7.5 * tough, vy: 0, g: 0, r: .4, l: 2.2 }); w.bossGo('steam'); } }
      else { b.vul = true; if (Math.floor(b.t * 8) !== Math.floor((b.t - dt) * 8)) w.emit('smoke', b.x + (w.rnd() - .5) * 1.5, b.y + 2.6); if (b.t > (fast ? 2.4 : 3)) w.bossGo('drive'); }
    }
    /* Beruehrung */
    if (w.state !== 'play' || b.up < .4 || b.st === 'dead') return;
    if (Math.abs(p.x - b.x) < b.hw + w.hw() * .7 && p.y < b.y + b.h * b.up && p.y + w.ht() > b.y) {
      if (p.mega > 0) return; if ((p.vy < -.5 || p.stomp) && p.py > b.y + b.h * b.up * .55) { var ok = w.bossHit(p.stomp ? 3 : 2); p.vy = 13.5; p.stomp = false; p.gr = false; p.jn = 1; p.full = true; if (!ok && !w.easy && b.k === 'walze' && b.st === 'go') p.vx = -b.dir * 4; p.happy = ok ? .8 : 0; }
      else if (!(b.vul && w.easy) && b.inv <= 0 && !(b.vul && (p.whirl > 0 || p.dig))) w.hurt(b.x);
      else if (b.vul) p.x += (p.x < b.x ? -1 : 1) * 3 * dt;
    }
  };

  /* ================= Zieleinlauf: Kipplaster beladen */
  P.goalStep = function (dt) {
    var w = this, p = w.p, foot = !p.form; w.gt += dt; var tx = w.goal + (foot ? .55 : 0); p.vx = 0; if (!p.ride) { p.x += clamp(tx - p.x, -4 * dt, 4 * dt); var g = w.gh(p.x); p.y += (g - p.y) * .3; } p.ang *= .9; p.gr = true; p.moving = Math.abs(tx - p.x) > .02; p.dig = 0; p.stomp = false; p.squash *= .9; p.spin = 0; p.inv = 0;
    var k = [1.0, 2.0, 3.0]; for (var i = 0; i < 3; i++) if (w.gt >= k[i] && w.scoops === i) { w.scoops++; w.emit('load', p.x + (foot ? 1.2 : 1.7), p.y + .6, i); }
    p.load = 0; for (i = 0; i < 3; i++) if (w.gt >= k[i] - .35 && w.gt < k[i] + .65) p.load = (w.gt - k[i] + .35) / 1.0;
    if (w.gt >= 3.9 && !w.horn) { w.horn = 1; p.happy = 9; w.emit('horn', w.truckX, p.y + 2); w.emit('fanfare', p.x, p.y); if (foot) p.ride = { x: p.x, y: p.y }; }
    if (w.gt > 4.7) w.truckX += dt * Math.min(9, (w.gt - 4.7) * 4.5);
    if (p.ride) { var u = clamp((w.gt - 3.95) / .6, 0, 1), bx = w.truckX - .8, by = w.gh(w.goal) + 2.35; p.x = p.ride.x + (bx - p.ride.x) * u; p.y = p.ride.y + (by - p.ride.y) * u + Math.sin(Math.PI * u) * 2; p.gr = u >= 1; }
    if (w.gt > 5.6 && !w.done) { w.done = true; w.emit('done', p.x, p.y); }
  };
  root.World = World;
})(typeof window !== 'undefined' ? window : globalThis);
