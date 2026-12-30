/* Spielwelt: reine Logik ohne Grafik (laeuft auch im Test unter Node). y zeigt nach oben, Einheit = Kachel. */
(function (root) {
  'use strict';
  var HW = .6, HT = 2.7, G = 34;
  function rng(s) { return function () { s |= 0; s = s + 0x6D2B79F5 | 0; var t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  var DEF = { mole: 1, hog: 1, bee: 1, peng: 1, roll: 1 };
  function World(level, opt) {
    this.L = level; this.easy = !!opt.easy; this.th = level.th; this.t = 0; this.ev = []; this.rnd = rng(level.len * 1000 | 0);
    this.S = level.S; this.len = level.len; this.goal = level.goal; this.nuts = []; this.stars = []; this.solids = []; this.plats = []; this.foes = []; this.piles = []; this.cones = []; this.lights = []; this.pick = []; this.signs = []; this.pops = [];
    this.got = { nuts: 0, stars: 0, total: 0 }; this.state = 'play'; this.gt = 0; this.scoops = 0;
    var w = this, sid = 0;
    level.items.forEach(function (o) {
      var a = o.a;
      switch (o.t) {
        case 'n': w.nuts.push({ x: o.x, y: o.y, r: w.nuts.length * .13 }); w.got.total++; break;
        case 'S': w.stars.push({ x: o.x, y: o.y, id: sid++ }); break;
        case 'c': w.solids.push({ k: 'c', x0: o.x - .5, x1: o.x + .5, y0: o.y, y1: o.y + 1, x: o.x, y: o.y, hp: 1 }); break;
        case 'B': w.solids.push({ k: 'B', x0: o.x - .82, x1: o.x + .82, y0: o.y, y1: o.y + 1.5, x: o.x, y: o.y, hp: w.easy ? 1 : 2, sh: 0 }); break;
        case 'k1': w.solids.push({ k: 'k1', x0: o.x - 1, x1: o.x + 1, y0: o.y, y1: o.y + 1, x: o.x, y: o.y, hp: 1e9 }); break;
        case 'k2': w.solids.push({ k: 'k2', x0: o.x - 1, x1: o.x + 1, y0: o.y, y1: o.y + 2, x: o.x, y: o.y, hp: 1e9 }); break;
        case 'T': w.solids.push({ k: 'T', x0: o.x - .85, x1: o.x + .85, y0: o.y, y1: o.y + .5, x: o.x, y: o.y, hp: 1e9, sq: 0 }); break;
        case 'pl': w.plats.push({ k: 'pl', w: a[0], x: o.x, y: o.y, x0: o.x - a[0] / 2, x1: o.x + a[0] / 2, dx: 0, dy: 0, dip: 0 }); break;
        case 'mv': w.plats.push({ k: 'mv', w: 3.2, bx: o.x, by: o.y, rx: a[0], ry: a[1], T: a[2], x: o.x, y: o.y, x0: o.x - 1.6, x1: o.x + 1.6, dx: 0, dy: 0, dip: 0 }); break;
        case 'P': w.piles.push({ x: o.x, y: o.y, st: 0, c: a[0] || 'n', pop: 0, id: a[0] === 'S' ? sid++ : -1 }); break;
        case 'cone': w.cones.push({ x: o.x, y: o.y, hit: 0, vx: 0, vy: 0, r: 0, vr: 0 }); break;
        case 'L': w.lights.push({ x: o.x, y: o.y, on: false }); break;
        case 'sign': w.signs.push({ x: o.x, y: o.y }); break;
        case 'H': case 'U': case 'M': w.pick.push({ k: o.t, x: o.x, y: o.y }); break;
        default: if (DEF[o.t]) w.foes.push({ k: o.t, x: o.x, y: o.y, bx: o.x, by: o.y, a: a, t: w.foes.length * .7, dir: -1, on: true, up: 0, fly: 0, vx: 0, vy: 0, r: 0 });
      }
    });
    this.nStars = sid; this.starGot = [];
    this.p = { x: 3, y: this.gh(3), px: 3, py: 0, vx: 0, vy: 0, face: 1, gr: true, on: null, coy: 0, jb: 0, jn: 0, dig: 0, digHit: false, stomp: false, inv: 0, hearts: 3, helm: false, mag: 0, ang: 0, spin: 0, idle: 0, happy: 0, squash: 0, land: 0, res: 0, stuck: 0, latch: 0, safe: 3, slow: 0 };
    this.cp = 3; this.step0();
  }
  var P = World.prototype;
  P.emit = function (t, x, y, d) { this.ev.push({ t: t, x: x, y: y, d: d }); };
  /* Bodenhoehe oder null (Grube) */
  P.gh = function (x) { var i = Math.floor(x * 2); if (i < 0) i = 0; var s = this.S[i]; if (!s) return null; var f = x * 2 - i; return s[0] + (s[1] - s[0]) * f; };
  P.gsup = function (x, y) { var g = this.gh(x); if (g !== null) return g; var a = this.gh(x - .42), b = this.gh(x + .42); return a === null ? b : b === null ? a : Math.max(a, b); };
  P.step0 = function () { var i, p; for (i = 0; i < this.plats.length; i++) { p = this.plats[i]; if (p.k === 'mv') { var s = Math.sin(this.t * 2 * Math.PI / p.T); p.nx = p.bx + p.rx * s; p.ny = p.by + p.ry * (p.rx ? 0 : Math.sin(this.t * 2 * Math.PI / p.T)) + (p.ry > 0 ? p.ry : 0); p.dx = p.nx - p.x; p.dy = p.ny - p.y; p.x = p.nx; p.y = p.ny; p.x0 = p.x - p.w / 2; p.x1 = p.x + p.w / 2; } } };
  P.step = function (dt, I) {
    var w = this, p = w.p; w.t += dt; p.px = p.x; p.py = p.y; w.step0();
    if (w.state === 'goal') { w.goalStep(dt); w.foeStep(dt); return; }
    if (w.state === 'rescue') { w.rescueStep(dt, I); w.foeStep(dt); return; }
    if (w.state === 'dead') { w.gt += dt; p.vy -= G * dt; p.y += p.vy * dt; if (w.gt > 1.5) w.respawn(); return; }
    if (w.state !== 'play') return;
    var easy = w.easy, max = easy ? 3.9 : 6.1, dir = 0;
    if (easy) { dir = I.l ? (p.gr ? -.6 : 0) : 1; }
    else if (I.latch) { if (I.rp) p.latch = p.latch < 0 ? 0 : 1; if (I.lp) p.latch = p.latch > 0 ? 0 : -1; dir = p.latch; }
    else { dir = (I.r ? 1 : 0) - (I.l ? 1 : 0); p.latch = 0; }
    if (easy && !p.gr) max = 5.3;
    /* Im Leicht-Modus vor Hindernissen selbst baggern */
    var auto = null; if (easy && p.gr && dir > 0) { auto = w.reach(1.75); if (auto) { if (!p.dig) I = { jump: I.jump, dig: true, hold: true }; dir = 0; } }
    if (p.dig && p.gr) max *= .55;
    var acc = p.gr ? (dir ? 24 : 30) : 17, tv = dir * max; if (dir) p.face = dir > 0 ? 1 : -1;
    if (p.vx < tv) p.vx = Math.min(tv, p.vx + acc * dt); else p.vx = Math.max(tv, p.vx - acc * dt);
    if (p.stomp) p.vx *= .9;
    /* mitfahren */
    if (p.on) { p.x += p.on.dx; p.y += p.on.dy; }
    /* Springen */
    p.jb = I.jump ? .15 : Math.max(0, p.jb - dt); p.coy = p.gr ? .12 : Math.max(0, p.coy - dt);
    if (p.jb > 0 && p.coy > 0) { p.vy = easy ? 14.6 : 15; p.gr = false; p.on = null; p.coy = 0; p.jb = 0; p.jn = 1; p.full = !!I.full; p.dig = 0; w.emit('jump', p.x, p.y); p.squash = -.16; }
    else if (I.jump && !p.gr && p.jn < 2 && !p.stomp) { p.vy = Math.max(p.vy, 0) * .15 + 12.6; p.jn = 2; p.jb = 0; p.spin = .55; p.full = true; w.emit('jump2', p.x, p.y); }
    if (!p.gr && p.vy > 5 && !I.hold && !p.full && p.jn === 1) p.vy -= 46 * dt;
    /* Stampfer / Baggern */
    if (I.stomp && !p.gr && !p.stomp && p.vy < 11) { p.stomp = true; p.vy = -19; p.spin = 0; w.emit('stomp0', p.x, p.y); }
    if (I.dig && !p.dig) { p.dig = 1e-4; p.digHit = false; w.emit('dig', p.x + p.face * 1.4, p.y + .5); }
    if (p.dig) { p.dig += dt; if (!p.digHit && p.dig > .15) { p.digHit = true; w.digHit(); } if (p.dig > .44) p.dig = 0; }
    p.spin = Math.max(0, p.spin - dt); p.vy -= (p.stomp ? 50 : easy ? G * .82 : G) * dt; if (p.vy < -21) p.vy = -21;
    w.moveX(p.vx * dt); w.moveY(p.vy * dt);
    /* Steigung */
    var ta = 0; if (p.gr && !p.on && p.gt) { var a = w.gh(p.x - .5), b = w.gh(p.x + .5); if (a !== null && b !== null && Math.abs(b - a) < 1.1) ta = Math.atan(b - a); } p.ang += (ta - p.ang) * Math.min(1, dt * 14);
    p.squash += (0 - p.squash) * Math.min(1, dt * 10); if (p.inv > 0) p.inv -= dt; if (p.happy > 0) p.happy -= dt; if (p.mag > 0) p.mag -= dt; p.idle = Math.abs(p.vx) < .2 && p.gr ? p.idle + dt : 0;
    /* Leicht-Modus: festgefahren -> huepft selbst */
    if (easy) { if (Math.abs(p.x - p.px) < .004 && p.gr && !I.l && !p.dig && !auto) p.stuck += dt; else if (p.gr) p.stuck = Math.max(0, p.stuck - dt * 2); if (p.stuck > 1.1) { p.stuck = 0; p.vy = 14.6; p.gr = false; p.jn = 1; p.full = true; p.auto2 = true; w.emit('jump', p.x, p.y); } if (p.auto2) { if (p.gr) p.auto2 = false; else if (p.vy < 2 && p.jn < 2 && w.blocked) { p.jn = 2; p.vy = 12.6; p.spin = .55; w.emit('jump2', p.x, p.y); } } }
    w.collect(dt); w.foeStep(dt); w.coneStep(dt);
    /* Grube */
    if (p.gr && !p.on && w.gh(p.x) !== null) { p.safeT = (p.safeT || 0) + dt; if (p.safeT > .1 && w.gh(p.x - 1) !== null && w.gh(p.x + 1) !== null) p.safe = p.x; } else p.safeT = 0;
    var low = w.pitLow(p.x); if (p.y < low - 2.0) w.fall();
    if (p.x > w.goal - 1.2 && p.gr) { w.state = 'goal'; w.gt = 0; w.truckX = w.goal + 5.6; p.vx = 0; p.face = 1; p.latch = 0; w.emit('goal', p.x, p.y); }
  };
  P.pitLow = function (x) { for (var i = 0; i < this.L.pits.length; i++) { var q = this.L.pits[i]; if (x > q[0] - 1 && x < q[1] + 1) return q[2]; } var g = this.gh(x); return g === null ? -4 : g; };
  P.moveX = function (dx) {
    var p = this.p, i, s, x = p.x + dx, w = this.L.walls; this.blocked = false;
    for (i = 0; i < w.length; i++) { s = w[i]; if (Math.abs(s.x - x) > 2) continue; if (p.y + .28 < s.top) { if (s.dir > 0 && p.x < s.x && x + HW > s.x) { x = s.x - HW; this.blocked = true; p.vx = Math.min(p.vx, 0); } else if (s.dir < 0 && p.x > s.x && x - HW < s.x) { x = s.x + HW; this.blocked = true; p.vx = Math.max(p.vx, 0); } } }
    for (i = 0; i < this.solids.length; i++) { s = this.solids[i]; if (s.x0 > x + 3 || s.x1 < x - 3) continue; if (p.y + .2 < s.y1 && p.y + HT > s.y0) { if (p.x <= s.x0 && x + HW > s.x0) { x = Math.max(p.x > s.x0 - HW ? p.x : s.x0 - HW, s.x0 - HW); if (x > s.x0 - HW) x = s.x0 - HW; this.blocked = true; p.vx = Math.min(p.vx, 0); } else if (p.x >= s.x1 && x - HW < s.x1) { x = s.x1 + HW; this.blocked = true; p.vx = Math.max(p.vx, 0); } } }
    p.x = Math.max(1, Math.min(this.len - 2, x));
  };
  P.moveY = function (dy) {
    var p = this.p, y0 = p.y, y = y0 + dy, i, s, was = p.gr, top = -1e9, on = null, vy = p.vy; p.gt = false;
    if (dy > 0) for (i = 0; i < this.solids.length; i++) { s = this.solids[i]; if (s.x1 > p.x - .45 && s.x0 < p.x + .45 && y0 + HT <= s.y0 + .1 && y + HT > s.y0) { y = s.y0 - HT; p.vy = -1; if (s.k === 'c') this.breakIt(i); break; } }
    if (p.vy <= 0) {
      var g = this.gsup(p.x, y); if (g !== null && (y <= g || (was && !p.on && y - g < .45 && p.vy > -8)) && y0 > g - .9) { top = g; p.gt = true; }
      for (i = 0; i < this.solids.length; i++) { s = this.solids[i]; if (s.x1 > p.x - .5 && s.x0 < p.x + .5 && y0 >= s.y1 - .22 && y <= s.y1 && s.y1 > top) { top = s.y1; on = s; p.gt = false; } }
      for (i = 0; i < this.plats.length; i++) { s = this.plats[i]; if (s.x1 > p.x - .42 && s.x0 < p.x + .42 && y0 - s.dy >= s.y - .16 && y <= s.y + (p.on === s ? .1 : 0) && s.y > top) { top = s.y; on = s; p.gt = false; } }
    }
    if (top > -1e8) {
      if (on && on.k === 'T') { on.sq = 1; p.y = top; p.vy = p.stomp ? 23.5 : 21; p.gr = false; p.jn = 1; p.full = true; p.stomp = false; p.on = null; p.happy = .8; this.emit('boing', p.x, p.y); return; }
      if (on && p.stomp && on.k === 'c') { this.breakIt(this.solids.indexOf(on)); p.vy = 6; p.stomp = false; p.y = top; this.shock(); return; }
      if (!was) { this.emit(p.stomp ? 'slam' : 'land', p.x, top, -vy); p.squash = Math.min(.22, -vy * .012); if (on) on.dip = .14; if (p.stomp) this.shock(); }
      p.y = top; p.vy = 0; p.gr = true; p.on = on && on.k !== undefined && (on.k === 'pl' || on.k === 'mv') ? on : null; p.jn = 0; p.stomp = false; p.spin = 0;
    } else { p.y = y; p.gr = false; p.on = null; }
  };
  P.shock = function () { var w = this, p = w.p, i; for (i = w.solids.length - 1; i >= 0; i--) { var s = w.solids[i]; if (Math.abs(s.x - p.x) < 1.7 && Math.abs(s.y - p.y) < 1.2 && s.hp < 100) w.hit(i, 2); } w.foes.forEach(function (f) { if (f.on && Math.abs(f.x - p.x) < 2.6 && Math.abs(f.y - p.y) < 1.4 && f.k !== 'bee') w.launch(f); }); w.piles.forEach(function (q) { if (Math.abs(q.x - p.x) < 1.4 && Math.abs(q.y - p.y) < 1) w.scoop(q); }); };
  P.reach = function (r) {
    var p = this.p, i, s; for (i = 0; i < this.solids.length; i++) { s = this.solids[i]; if (s.hp < 100 && s.x0 > p.x && s.x0 - p.x < r && s.y0 < p.y + 1.4 && s.y1 > p.y + .2) return s; }
    for (i = 0; i < this.piles.length; i++) { s = this.piles[i]; if (s.st < 3 && s.x - p.x > .4 && s.x - p.x < r + .3 && Math.abs(s.y - p.y) < .8) return s; } return null;
  };
  P.digHit = function () {
    var w = this, p = w.p, f = p.face, any = false, i, a = p.x + f * .1, b = p.x + f * 2.35, x0 = Math.min(a, b), x1 = Math.max(a, b);
    for (i = w.solids.length - 1; i >= 0; i--) { var s = w.solids[i]; if (s.x1 > x0 && s.x0 < x1 && s.y1 > p.y - .4 && s.y0 < p.y + 1.6 && s.hp < 100) { w.hit(i, 1); any = true; if (s.k === 'B') break; } }
    w.piles.forEach(function (q) { if (q.st < 3 && q.x > x0 - .6 && q.x < x1 + .4 && Math.abs(q.y - p.y) < 1.2) { w.scoop(q); any = true; } });
    w.foes.forEach(function (e) { if (e.on && !e.fly && e.x > x0 - .5 && e.x < x1 + .4 && e.y > p.y - 1 && e.y < p.y + 2.2 && (e.k !== 'mole' || e.up > .3)) { w.launch(e, f); any = true; } });
    if (!any) w.emit('scrape', p.x + f * 1.7, p.y);
  };
  P.hit = function (i, n) { var s = this.solids[i]; s.hp -= n; if (s.hp <= 0) this.breakIt(i); else { s.sh = 1; this.emit('crack', s.x, s.y + .8); } };
  P.breakIt = function (i) { var s = this.solids[i]; this.solids.splice(i, 1); this.emit(s.k === 'B' ? 'rock' : 'crate', s.x, s.y + .5); var n = s.k === 'B' ? 5 : 2; for (var j = 0; j < n; j++) this.pop(s.x, s.y + .7, j, n); if (s.k === 'B') this.p.happy = .8; };
  P.pop = function (x, y, j, n) { this.pops.push({ x: x, y: y, vx: (j - (n - 1) / 2) * 1.5 + .6 * this.p.face, vy: 7.5 + this.rnd() * 2, t: 0, r: j * .2 }); this.got.total++; };
  P.scoop = function (q) { if (q.st > 2) return; q.st++; q.pop = 1; this.emit('sand', q.x, q.y + .5, q.st); if (q.st < 3) { this.pop(q.x, q.y + .8, 0, 2); this.pop(q.x, q.y + .8, 1, 2); } else { if (q.c === 'S') this.stars.push({ x: q.x, y: q.y + 1.6, id: q.id, pop: .5 }); else if (q.c === 'H') this.pick.push({ k: 'H', x: q.x, y: q.y + 1.2 }); else for (var j = 0; j < 5; j++) this.pop(q.x, q.y + .8, j, 5); this.p.happy = 1; this.emit('found', q.x, q.y + 1); } };
  P.launch = function (f, dir) { if (f.fly) return; f.fly = 1e-3; f.vx = (dir || (f.x > this.p.x ? 1 : -1)) * 5; f.vy = 9; this.emit(f.k === 'roll' ? 'rock' : 'bonk', f.x, f.y + .6, f.k); if (f.k === 'roll') { f.on = false; } for (var j = 0; j < 3; j++) this.pop(f.x, f.y + .7, j, 3); };
  P.hurt = function (fx) {
    var p = this.p; if (p.inv > 0 || this.state !== 'play') return; p.inv = 1.6; p.vy = 8; p.gr = false; p.on = null; p.vx = (p.x < fx ? -1 : 1) * 5; p.latch = 0; p.stomp = false; p.dig = 0; p.jn = 1; p.full = true;
    if (p.helm) { p.helm = false; this.emit('helmoff', p.x, p.y + 3); return; }
    p.hearts--; this.emit('hurt', p.x, p.y + 1.5); if (p.hearts <= 0) this.die();
  };
  P.die = function () { this.state = 'dead'; this.gt = 0; this.p.vy = 9; this.emit('die', this.p.x, this.p.y); };
  P.respawn = function () { var p = this.p; p.hearts = 3; p.x = this.cp; p.y = this.gh(p.x) + 6; p.vx = 0; p.vy = 0; p.gr = false; p.inv = 2; p.latch = 0; p.face = 1; p.dig = 0; p.stomp = false; this.state = 'rescue'; this.rs = { x0: p.x, y0: p.y, x1: p.x, y1: this.gh(p.x), t: 0, T: 1.6, up: 0 }; this.emit('respawn', p.x, p.y); };
  P.fall = function () {
    var p = this.p, tx, q = null, i; for (i = 0; i < this.L.pits.length; i++) if (p.x > this.L.pits[i][0] - 1.5 && p.x < this.L.pits[i][1] + 1.5) q = this.L.pits[i];
    this.emit('splash', p.x, (q ? q[2] : p.y) - 1.2); p.stomp = false; p.dig = 0; p.latch = 0;
    if (!this.easy) { if (p.helm) p.helm = false; else p.hearts--; if (p.hearts <= 0) { this.die(); return; } }
    tx = this.easy && q ? q[1] + 1.4 : q && p.safe > q[0] ? q[0] - 1.4 : p.safe; if (this.gh(tx) === null) tx = q ? q[0] - 1.4 : p.safe;
    this.state = 'rescue'; this.rs = { x0: p.x, y0: p.y, x1: tx, y1: this.gh(tx), t: 0, T: 2.0, up: 3.2 }; p.vx = p.vy = 0; p.gr = false; p.on = null; this.emit('balloon', p.x, p.y);
  };
  P.rescueStep = function (dt) {
    var p = this.p, r = this.rs; r.t += dt; var t = Math.min(1, r.t / r.T), e = t * t * (3 - 2 * t), my = Math.max(r.y0, r.y1) + r.up; p.x = r.x0 + (r.x1 - r.x0) * Math.max(0, Math.min(1, (e - .2) / .65));
    p.y = r.up ? (e < .45 ? r.y0 + (my - r.y0) * (e / .45) : my + (r.y1 - my) * ((e - .45) / .55)) : r.y0 + (r.y1 - r.y0) * e; p.face = 1; p.ang *= .9; p.vy = 0; if (t >= 1) { p.y = r.y1; p.gr = true; p.gt = true; p.inv = 1.4; p.vx = 0; p.jn = 0; this.state = 'play'; p.safe = p.x; this.emit('land', p.x, p.y, 5); }
  };
  P.collect = function (dt) {
    var w = this, p = w.p, i, o, cy = p.y + 1.35, d;
    for (i = w.nuts.length - 1; i >= 0; i--) { o = w.nuts[i]; d = o.x - p.x; if (d > 7 || d < -7) continue; var e = o.y + .35 - cy; if (p.mag > 0 && d * d + e * e < 26) o.m = 1; if (o.m) { var l = Math.sqrt(d * d + e * e) + .01, v = Math.min(l, 15 * dt); o.x -= d / l * v; o.y -= e / l * v; } if (Math.abs(d) < 1.0 && Math.abs(e) < 1.65) { w.nuts.splice(i, 1); w.got.nuts++; w.emit('nut', o.x, o.y + .3); } }
    for (i = w.pops.length - 1; i >= 0; i--) { o = w.pops[i]; o.t += dt; o.vy -= 22 * dt; if (o.t > .55) { d = p.x - o.x; var ey = cy - o.y; l = Math.sqrt(d * d + ey * ey) + .01; o.vx = d / l * 13; o.vy = ey / l * 13; } o.x += o.vx * dt; o.y += o.vy * dt; if (o.t > .35 && Math.abs(o.x - p.x) < .9 && Math.abs(o.y - cy) < 1.5) { w.pops.splice(i, 1); w.got.nuts++; w.emit('nut', o.x, o.y); } }
    for (i = w.stars.length - 1; i >= 0; i--) { o = w.stars[i]; if (o.pop > 0) { o.pop -= dt; continue; } if (Math.abs(o.x - p.x) < 1.25 && o.y + .5 > p.y - .3 && o.y + .3 < p.y + 3.2) { w.stars.splice(i, 1); w.got.stars++; w.starGot[o.id] = true; p.happy = 1.6; w.emit('star', o.x, o.y + .5); } else if (w.easy && o.pop !== undefined) { o.x += (p.x - o.x) * dt * 4; } }
    for (i = w.pick.length - 1; i >= 0; i--) { o = w.pick[i]; if (Math.abs(o.x - p.x) < 1.1 && o.y + .5 > p.y && o.y < p.y + 2.8) { w.pick.splice(i, 1); if (o.k === 'H') { if (p.hearts < 5) p.hearts++; } if (o.k === 'U') p.helm = true; if (o.k === 'M') p.mag = 12; p.happy = 1.2; w.emit('power', o.x, o.y + .5, o.k); } }
    w.lights.forEach(function (l) { if (!l.on && p.x > l.x - .3 && p.gr) { l.on = true; w.cp = l.x; w.emit('check', l.x, l.y + 2); } });
    w.solids.forEach(function (s) { if (s.sq > 0) s.sq = Math.max(0, s.sq - dt * 3); if (s.sh > 0) s.sh = Math.max(0, s.sh - dt * 4); }); w.plats.forEach(function (s) { if (s.dip) s.dip = Math.max(0, s.dip - dt * .5); }); w.piles.forEach(function (q) { if (q.pop > 0) q.pop = Math.max(0, q.pop - dt * 4); });
  };
  P.foeStep = function (dt) {
    var w = this, p = w.p, i;
    for (i = w.foes.length - 1; i >= 0; i--) {
      var f = w.foes[i]; f.t += dt;
      if (f.k === 'roll' && !f.child) { if (Math.abs(f.x - p.x) < 24 && p.x < f.x - 2) { f.c = (f.c === undefined ? 1.2 : f.c) - dt; if (f.c <= 0) { f.c = f.a[0]; w.foes.push({ k: 'roll', child: 1, x: f.bx, y: f.by + 2, on: true, t: 0, vx: w.easy ? -2.6 : -3.6, vy: 0, r: 0, fly: 0, up: 1, life: 14 }); } } continue; }
      if (f.fly) { f.fly += dt; f.vy -= 24 * dt; f.x += f.vx * dt; f.y += f.vy * dt; f.r += dt * 9; if (f.fly > 2) w.foes.splice(i, 1); continue; }
      if (Math.abs(f.x - p.x) > 26) { if (f.child) w.foes.splice(i, 1); continue; }
      var hw = .55, h0 = 0, h1 = 1.1;
      if (f.k === 'mole') { var c = f.t % 4; f.up = c < 1.5 ? 0 : c < 1.75 ? (c - 1.5) * 4 : c < 3.7 ? 1 : (4 - c) / .3; if (c >= 1.5 && c - dt < 1.5 && Math.abs(f.x - p.x) < 11) w.emit('mole', f.x, f.y); if (f.up < .4) continue; hw = .5; h1 = 1.5 * f.up; }
      else if (f.k === 'hog' || f.k === 'peng') { var sp = f.k === 'hog' ? 1.1 : 1.9; f.x += f.dir * sp * dt; if (f.x < f.bx - f.a[0]) { f.x = f.bx - f.a[0]; f.dir = 1; } if (f.x > f.bx + f.a[0]) { f.x = f.bx + f.a[0]; f.dir = -1; } var g = w.gh(f.x); if (g !== null) f.y = g; if (f.k === 'peng') h1 = 1.35; }
      else if (f.k === 'bee') { var ox = f.x; f.x = f.bx + Math.sin(f.t * .9) * f.a[0]; f.y = f.by + Math.sin(f.t * 2.3) * f.a[1]; f.dir = f.x > ox ? 1 : -1; hw = .5; h0 = .1; }
      else if (f.k === 'roll') { f.life -= dt; f.vy -= 30 * dt; f.x += f.vx * dt; f.y += f.vy * dt; f.r -= f.vx * dt / .72; g = w.gh(f.x); if (g !== null && f.y < g) { if (f.vy < -6) w.emit('thud', f.x, g); f.y = g; f.vy = f.vy < -5 ? -f.vy * .3 : 0; } var wl = w.L.walls, k; for (k = 0; k < wl.length; k++) if (wl[k].dir < 0 && f.y + .3 < wl[k].top && Math.abs(f.x - .7 - wl[k].x) < .1) f.life = 0; if (f.y < w.pitLow(f.x) - 3) f.life = -9; if (f.life <= 0) { if (f.life > -5) w.emit('rock', f.x, f.y + .6); w.foes.splice(i, 1); continue; } h1 = 1.4; }
      if (w.state !== 'play') continue;
      if (Math.abs(f.x - p.x) < hw + .5 && f.y + h1 > p.y && f.y + h0 < p.y + 2.5) {
        var above = p.vy < -.5 && p.py > f.y + h1 * .5;
        if (p.stomp) w.launch(f); else if (above && f.k !== 'hog' && f.k !== 'roll') { w.launch(f); p.vy = 11.5; p.gr = false; p.jn = 1; p.full = true; p.happy = .6; } else if (w.easy) { w.launch(f, p.face); p.happy = .6; } else if (above && f.k === 'hog') { w.hurt(f.x); p.vy = 11; } else w.hurt(f.x);
      }
    }
  };
  P.coneStep = function (dt) { var w = this, p = w.p; w.cones.forEach(function (c) { if (!c.hit) { if (Math.abs(c.x - p.x) < .85 && Math.abs(c.y - p.y) < .9) { c.hit = 1e-3; c.vx = p.vx * 1.5 + p.face * 1.5; c.vy = 7 + w.rnd() * 4; c.vr = p.face * (6 + w.rnd() * 6); w.emit('cone', c.x, c.y + .5); w.pop(c.x, c.y + .6, 0, 1); } } else if (c.hit < 6) { c.hit += dt; c.vy -= 26 * dt; c.x += c.vx * dt; c.y += c.vy * dt; c.r += c.vr * dt; var g = w.gh(c.x); if (g !== null && c.y < g && c.vy < 0 && c.y > g - 1) { c.y = g; c.vy = -c.vy * .45; c.vx *= .6; c.vr *= .5; if (Math.abs(c.vy) < 1.2) { c.vy = 0; } } } }); };
  /* Zieleinlauf: Bagger belaedt den Kipplaster */
  P.goalStep = function (dt) {
    var w = this, p = w.p; w.gt += dt; var tx = w.goal; p.vx = 0; p.x += Math.max(-4 * dt, Math.min(4 * dt, tx - p.x)); var g = w.gh(p.x); p.y += (g - p.y) * .3; p.ang *= .9; p.gr = true; p.moving = Math.abs(tx - p.x) > .02; p.dig = 0; p.stomp = false; p.squash *= .9; p.spin = 0; p.inv = 0;
    var k = [1.0, 2.1, 3.2]; for (var i = 0; i < 3; i++) if (w.gt >= k[i] && w.scoops === i) { w.scoops++; w.emit('load', p.x + 1.7, p.y + .6, i); }
    p.load = 0; for (i = 0; i < 3; i++) if (w.gt >= k[i] - .35 && w.gt < k[i] + .75) p.load = (w.gt - k[i] + .35) / 1.1;
    if (w.gt >= 4.3 && !w.horn) { w.horn = 1; p.happy = 9; w.emit('horn', w.truckX, p.y + 2); w.emit('fanfare', p.x, p.y); }
    if (w.gt > 5.1) w.truckX += dt * Math.min(9, (w.gt - 5.1) * 4.5);
    if (w.gt > 5.9 && !w.done) { w.done = true; w.emit('done', p.x, p.y); }
  };
  root.World = World;
})(typeof window !== 'undefined' ? window : globalThis);
