/* Level-Baukasten. Einheit = Kachel. Neue Welt = zu Fuss, der Bagger steckt im Paket (pk). Objekte: [typ, dx, dy, ...] relativ zum Abschnittsanfang und zur Bodenhoehe. */
(function (root) {
  'use strict';
  function Builder(th) { this.th = th; this.H = []; this.S = []; this.x = 0; this.h = 0; this.items = []; this.pits = []; this.walls = []; }
  var P = Builder.prototype;
  P._put = function (l, x0, h0, prof) { var s = this; (l || []).forEach(function (a) { s.items.push({ t: a[0], x: x0 + a[1], y: (prof ? prof(a[1]) : h0) + (a[2] || 0), a: a.slice(3) }); }); };
  P._seg = function (n, f, l) { var x0 = this.x, h0 = this.h, i; for (i = 0; i < n * 2; i++) this.S.push([f(i / 2), f((i + 1) / 2)]); this.x += n; this.h = f(n); this._put(l, x0, h0, f); return this; };
  P.f = function (n, l) { var h = this.h; return this._seg(n, function () { return h; }, l); };
  P.s = function (n, dh, l) { var h = this.h; return this._seg(n, function (t) { t = Math.max(0, Math.min(1, t / n)); return h + dh * (t * t * (3 - 2 * t)); }, l); };
  P.hill = function (n, dh, l) { var h = this.h; return this._seg(n, function (t) { return h + dh * (1 - Math.cos(2 * Math.PI * Math.max(0, Math.min(1, t / n)))) / 2; }, l); };
  P.step = function (dh) { this.h += dh; return this; };
  P.pit = function (n, dh, l) { var h = this.h; for (var i = 0; i < n * 2; i++) this.S.push(null); this.pits.push([this.x, this.x + n, Math.min(h, h + (dh || 0))]); this._put(l, this.x, h); this.x += n; this.h += dh || 0; return this; };
  /* Boss-Arena: davor Ampel als Speicherpunkt */
  P.arena = function (k, l) { this.f(8, mix([['L', 4, 0]], row(3, 1, .6))); var x0 = this.x; this.f(22, l); this.boss = { k: k, x0: x0, x1: this.x }; return this.f(4); };
  P.end = function () {
    var g = this.x + 5; this.f(24); var S = this.S, w = [], i; this.goal = g; this.main = this.x;
    if (this.room) { for (i = 0; i < 44; i++) S.push(null); this.x += 22; var x0 = this.x; this.h = 0; this.f(28, this.room.concat([['R', 25, 0, 'out']])); this.bonus = [x0, this.x]; for (i = 0; i < 44; i++) S.push(null); this.x += 22; }
    for (i = 1; i < S.length; i++) { var a = S[i - 1], b = S[i]; if (a && !b) w.push({ x: i / 2, top: a[1], dir: -1 }); else if (!a && b) w.push({ x: i / 2, top: b[0], dir: 1 }); else if (a && b && Math.abs(b[0] - a[1]) > .05) w.push(b[0] > a[1] ? { x: i / 2, top: b[0], dir: 1 } : { x: i / 2, top: a[1], dir: -1 }); }
    this.walls = w; this.len = this.x; return this;
  };
  function row(n, dx, dy, st) { var o = []; for (var i = 0; i < n; i++) o.push(['n', dx + i * (st || 1), dy]); return o; }
  function arc(n, dx, dy, w, h) { var o = []; for (var i = 0; i < n; i++) { var t = n > 1 ? i / (n - 1) : .5; o.push(['n', dx + w * t, dy + h * 4 * t * (1 - t)]); } return o; }
  function mix() { return [].concat.apply([], arguments); }
  var W = [];
  function lv(th, name, fn) { W.push({ th: th, name: name, make: function () { var b = new Builder(th); b.name = name; fn(b); return b.end(); } }); }
  function wall(dx, h, dy) { var o = []; for (var i = 0; i < h; i++) o.push(['Z', dx, (dy || 0) + i]); return o; }
  function trio(dx, c, l, r) { return [[l ? 'Q' : 'Z', dx - 1, 3.6, l], ['Q', dx, 3.6, c], [r ? 'Q' : 'Z', dx + 1, 3.6, r]]; }
  function fly(d, dh) { return arc(11, 0, .8, d, 7.6 + (dh || 0) * .3).slice(1, -1); }
  function at(dx, l) { return l.map(function (a) { a = a.slice(); a[1] += dx; return a; }); }
  /* Bonusraeume */
  function schatz(extra) { return mix(row(8, 7, .7), row(8, 7, 1.9), row(8, 7, 3.1), trio(18, 'N', 'n', 'n'), extra || []); }

  /* ===== Welt 1: Blumenwiese ===== */
  lv('g', 'Los geht’s!', function (b) {
    b.f(13, mix([['sign', 6, 0]], row(4, 8, .6))).f(10, mix([['Q', 4, 3.6, 'n'], ['Q', 5, 3.6, 'N'], ['Q', 6, 3.6, 'n']], row(2, 8, .6))).hill(8, 1.2, row(5, 2, .6)).f(9, mix([['P', 4, 0], ['cone', 7.4, 0]]))
      .pit(2.5, 0, arc(5, -1, 1.6, 4.5, 1.6)).f(10, mix([['c', 4, 0], ['c', 5, 0], ['c', 5, 1]], row(2, 7.5, .6))).f(9, mix([['mole', 5, 0]], arc(5, 3, 1.8, 4, 1.4))).f(9, [['L', 2, 0], ['T', 6, 0], ['S', 6, 6.6]]).pit(3, 0, arc(5, -1, 1.7, 5, 1.8))
      .f(14, mix(row(3, 2, .6), [['pk', 8, 0]])).f(11, mix([['B', 4, 0], ['cone', 7, 0], ['cone', 7.8, 0], ['cone', 8.6, 0]])).f(10, mix([['Q', 4, 3.6, 'G']], row(3, 6, .6))).f(16, mix([['c', 4, 0], ['c', 4, 1], ['hog', 7.5, 0, 1], ['hog', 10.5, 0, 1], ['c', 14, 0], ['c', 14, 1]], row(3, 11, 2.4)))
      .pit(3, 0, arc(6, -1, 1.7, 5, 2)).f(9, [['P', 4, 0, 'S'], ['mole', 7.4, 0]]).s(6, 2, row(4, 1, .7)).f(9, mix([['pl', 4, 2.4, 3], ['S', 4, 3.1], ['hog', 5, 0, 2]])).s(6, -2, row(5, .5, .7)).f(5, row(3, 1, .6));
  });
  lv('g', 'Maulwurf-Alarm', function (b) {
    b.room = schatz([['S', 21.4, 3.4]]);
    b.f(10, row(4, 5, .6)).f(10, mix([['mole', 4, 0], ['mole', 7.5, 0]], arc(4, 2.5, 1.9, 3, 1.4))).step(1).f(10, mix(trio(5, 'm'), [['c', 8, 0]])).pit(3, 0, arc(6, -1, 1.7, 5, 2)).f(8, [['P', 4, 0]]).f(9, mix([['tu', 2.5, 0]], row(4, 4.5, .6)))
      .f(16, mix([['c', 1, 0], ['c', 2, 0], ['c', 2, 1], ['mole', 5, 0], ['c', 8, 0], ['c', 8, 1], ['c', 9, 0]], row(4, 11, .6))).f(10, [['L', 1.5, 0], ['R', 5, 0, 'in'], ['n', 8, .6]]).step(-1).f(9, mix([['bee', 5, 2, 2, .8]], row(4, 3, .6))).pit(6, 0, mix([['pl', 3, .2, 2]], row(2, 2.5, .9)))
      .f(8, [['R', 4, 0, 'back']]).f(10, mix([['pk', 5, 0]], row(3, 7, .6))).f(12, mix([['Q', 3, 3.6, 'A']], [['c', 6.6, 0], ['c', 7.6, 0], ['c', 7.6, 1], ['hog', 10, 0, 1]])).hill(12, 2.4, mix([['mole', 6, 0]], row(4, 1.5, .7), row(3, 8, .7)))
      .f(12, mix([['T', 4, 0], ['pl', 8, 4.4, 5], ['S', 9, 5.2]], row(4, 6.4, 5), [['c', 9, 0], ['c', 10, 0]])).pit(3, 0, arc(6, -1, 1.7, 5, 2)).f(9, [['L', 1.5, 0], ['P', 5, 0, 'S']]).f(8, row(5, 2, .6));
  });
  lv('g', 'Der Maulwurf-König', function (b) {
    b.f(9, row(4, 4, .6)).f(10, mix([['bee', 5, 1.8, 2, .6]], trio(5, 'm'))).pit(4, 0, arc(6, -.6, 1.8, 5.2, 2)).f(8, [['hog', 4, 0, 1.8]]).f(10, mix([['kan', 5, 0, 24, 1.5]], at(5, fly(24)))).pit(11, 1.5, [['pl', 3, .6, 2], ['pl', 7, 1.2, 2], ['S', 7, 5]])
      .f(12, mix([['L', 9, 0]], row(4, 5, .6))).f(9, [['mole', 3, 0], ['mole', 6, 0], ['n', 4.5, 2], ['n', 7.5, 2]]).pit(3, -1.5, arc(5, -.8, 1.7, 4.6, 1.8)).f(10, mix(wall(5, 3), wall(6, 3), [['P', 8.4, 0, 'S']])).f(9, mix([['pk', 5, 0]])).f(10, mix([['hog', 3, 0, 1.4], ['bee', 6, 2.6, 1.5, .7], ['Q', 8, 3.6, 'm']], row(3, 4, .6)))
      .s(5, 1.5).f(9, mix([['pl', 4, 2.6, 3], ['S', 4, 5.8]], row(3, 3, 3.2), [['U', 7, .7]])).s(5, -1.5, row(4, .5, .7)).arena('king').f(5, row(3, 1, .6));
  });

  /* ===== Welt 2: Große Baustelle ===== */
  lv('b', 'Helm auf!', function (b) {
    b.f(11, mix([['U', 6, .7], ['cone', 8.5, 0], ['cone', 9.3, 0]])).f(10, mix([['robo', 5, 0, 1.6]], [['Q', 7.5, 3.6, 'n'], ['Q', 8.5, 3.6, 'N']])).f(9, mix([['k1', 4, 0], ['k2', 6, 0]], [['n', 4, 1.6], ['n', 6, 2.6]])).pit(10, 0, mix([['zip', -1.4, 3.4, 13, .3]], row(6, 2, 2.6)))
      .f(10, mix([['L', 4, 0]], row(3, 5.5, .6))).f(9, [['P', 3, 0], ['P', 6.5, 0]]).step(1).f(8, mix([['pl', 4, 2.4, 3], ['S', 4, 5.8]], row(3, 3, 3), [['robo', 5, 0, 1.6]])).step(1).f(12, mix([['pk', 7, 0]], row(3, 2.5, .6))).step(-2)
      .f(12, mix(wall(5, 4), wall(6, 4), wall(9, 2), [['n', 10.5, .6]])).f(10, [['Q', 5, 3.6, 'J'], ['n', 7, .6], ['n', 8, .6]]).pit(12, 1, mix([['pl', 3, .6, 2], ['pl', 6.6, 1.6, 2], ['pl', 9.8, 1, 2], ['S', 6.6, 6]], row(4, 1.5, 4), row(4, 8, 4))).f(9, [['L', 2, 0], ['robo', 6, 0, 1.8]])
      .f(10, mix([['tu', 2, 0], ['c', 5, 0], ['c', 6, 0], ['c', 6, 1], ['B', 8.4, 0]])).f(9, mix([['robo', 3, 0, 1], ['c', 5.5, 0]], row(3, 6.5, .6))).pit(4, -1, arc(6, -.6, 1.8, 5.2, 2)).f(8, [['P', 4, 0, 'S']]).f(6, row(4, 1, .6));
  });
  lv('b', 'Am Kran', function (b) {
    b.room = schatz([['H', 21.4, .7], ['Q', 21.4, 3.6, 'm']]);
    b.f(9, row(4, 4, .6)).pit(9, 0, mix([['mv', 4.5, .3, 2.6, 0, 5.4]], row(6, 2, 1.4))).f(9, mix([['robo', 5, 0, 1.6]], trio(5, 'm'))).f(8, [['mv', 4, 1.6, 0, 1.6, 5], ['n', 4, 5], ['c', 7, 0]]).step(3.2).f(9, mix([['bee', 4, 2, 1.6, .6]], row(3, 5.5, .6)))
      .pit(12, -1.6, mix([['zip', -1.4, 3.4, 15, -1.2], ['S', 6, 4.6]], row(5, 1.5, 2.2))).f(10, [['L', 4, 0], ['B', 7.4, 0]]).step(-1.6).f(9, [['R', 4.5, 0, 'in'], ['n', 7, .6]]).f(9, mix([['robo', 3, 0, 1], ['robo', 6, 0, 1], ['pl', 4.5, 2.6, 3]], row(3, 3.5, 3.2))).pit(4, 0, arc(6, -.6, 1.8, 5.2, 2))
      .f(8, [['R', 4, 0, 'back']]).f(11, mix([['pk', 5, 0]], row(3, 7, .6))).f(10, mix([['kan', 5, 0, 26, 1.5]], at(5, fly(26)))).pit(13, 1.5, [['mv', 3.4, .3, 1.6, 0, 4.4], ['mv', 9.4, .6, 1.6, 0, 5.2]]).f(13, mix([['L', 10.5, 0]], row(3, 6, .6)))
      .f(9, mix([['P', 3, 0, 'S'], ['cone', 5.5, 0], ['cone', 6.3, 0], ['cone', 7.1, 0]])).pit(4, -1.5, arc(6, -.6, 1.8, 5.2, 1.6)).f(12, mix([['T', 3, 0], ['pl', 6.5, 4.6, 3], ['pl', 10, 5.6, 2], ['S', 10, 6.4], ['robo', 8, 0, 1.6]], row(3, 5.5, 5.2))).f(6, row(4, 1, .6));
  });
  lv('b', 'Die Dampfwalze', function (b) {
    b.f(9, row(4, 4, .6)).f(12, mix([['k2', 5, 0], ['T', 2.6, 0], ['n', 5, 2.7], ['Q', 10, 3.6, 'm']])).pit(3, 1, arc(5, -.8, 1.9, 4.6, 1.8)).f(9, [['robo', 3.6, 0, 1.4], ['c', 7, 0], ['c', 7, 1]]).f(16, mix([['tu', 2, 0], ['c', 5, 0], ['robo', 7.5, 0, 1]], wall(10, 3), wall(11, 3), row(3, 13, .6)))
      .pit(9, -1, mix([['mv', 4.5, .1, 2.4, 0, 5], ['S', 4.5, 5]], row(5, 2.5, 1.5))).f(9, [['L', 2, 0], ['pk', 6, 0]]).f(12, mix([['Q', 3, 3.6, 'X']], row(6, 5, .6))).f(16, mix(wall(2, 4), wall(3, 4), [['B', 5.5, 0], ['robo', 8, 0, 1], ['c', 10, 0], ['c', 11, 0], ['c', 10, 1], ['B', 13.5, 0]]))
      .f(9, mix(wall(3, 5), [['robo', 6, 0, 1]], [['P', 7.8, 0, 'S']])).pit(4, 0, arc(6, -.6, 1.8, 5.2, 2)).f(10, mix([['pl', 4, 2.4, 2], ['pl', 7, 4.4, 2], ['S', 7, 5.2], ['H', 8.6, .7]], [['n', 4, 3.2]])).arena('walze').f(5, row(3, 1, .6));
  });

  /* ===== Welt 3: Steinbruch ===== */
  lv('q', 'Rollende Steine', function (b) {
    b.f(9, row(4, 4, .6)).s(8, 2.6, row(6, 1, .7)).f(9, mix([['mole', 6, 0]], [['Q', 3, 3.6, 'N'], ['Q', 4, 3.6, 'n']])).s(6, -1.6, row(4, 1, .7)).f(8, [['P', 3, 0], ['hog', 6, 0, 1.2]]).pit(3.5, 0, arc(6, -.7, 1.8, 5, 1.9)).f(5)
      .s(10, 3.4, mix([['roll', 11, 0, 3.6]], row(7, 1.5, .7))).f(6, [['L', 4.2, 0]]).f(10, mix([['kan', 5, 0, 26, -2]], at(5, fly(26)))).pit(13, -2, [['pl', 3, 0, 2], ['pl', 6.6, .4, 2], ['pl', 10, 0, 2], ['S', 6.6, 4.4]]).f(13, mix([['L', 10.5, 0]], row(3, 6, .6)))
      .f(10, [['pk', 5, 0], ['n', 7.5, .6], ['n', 8.5, .6]]).f(11, [['B', 3, 0], ['B', 5, 0], ['Q', 8.4, 3.6, 'A']]).f(14, mix([['mole', 3, 0], ['hog', 5.5, 0, 1], ['mole', 8, 0], ['B', 11, 0]], row(3, 4, 2.4))).f(9, mix([['k1', 3, 0], ['k2', 5, 0], ['pl', 8, 3.6, 2], ['S', 8, 4.4]], [['n', 5, 2.6]]))
      .s(12, 3, mix([['roll', 13, 0, 3.2]], row(8, 2, .7))).f(8, [['P', 5, 0, 'S']]).pit(4, -1.5, arc(6, -.6, 1.6, 5.2, 1.8)).s(6, -1.5, row(5, .5, .7)).f(7, row(4, 2, .6));
  });
  lv('q', 'Die Schlucht', function (b) {
    b.room = schatz([['S', 21.4, 3.4], ['U', 5, .7]]);
    b.f(9, row(4, 4, .6)).pit(4, 0, arc(6, -.6, 1.8, 5.2, 2)).f(10, mix([['mole', 3.4, 0]], trio(6.5, 'm'))).pit(13, -1, mix([['zip', -1.4, 3.4, 16, -.6], ['bee', 6, 4.2, 2, .5]], row(6, 2, 2.4))).f(10, [['L', 4, 0], ['P', 7, 0]]).step(1.6).f(8, [['c', 3, 0], ['c', 3, 1], ['c', 4, 0], ['hog', 6.4, 0, 1]])
      .f(9, [['R', 4.5, 0, 'in']]).pit(9, 0, mix([['mv', 4.5, .3, 2.6, 0, 5]], row(5, 2.5, 1.4))).f(8, [['R', 4, 0, 'back']]).f(10, [['pk', 5, 0], ['n', 7.5, .6]]).f(9, [['Q', 5, 3.6, 'J'], ['n', 7, .6]]).pit(16, 1, mix([['mv', 3, .3, 1.4, 0, 4.4], ['pl', 7, 1.6, 2], ['mv', 11.4, .8, 1.6, 0, 4.4], ['S', 7, 6.4]], row(4, 1, 4), row(5, 9, 4)))
      .f(9, [['L', 2, 0], ['H', 4, .7], ['hog', 7, 0, 1.2]]).f(9, mix(wall(3, 4), wall(4, 4), [['mole', 7, 0]])).pit(4, -1.6, arc(6, -.6, 1.6, 5.2, 1.8)).s(10, 3, mix([['roll', 11, 0, 3]], row(6, 2, .7))).f(9, mix([['k2', 6, 0], ['P', 2.6, 0, 'S']], [['n', 6, 2.6]])).s(8, -3, row(6, 1, .7)).f(6, row(4, 1, .6));
  });
  lv('q', 'Der Steingolem', function (b) {
    b.f(9, mix([['U', 5, .7], ['n', 7, .6], ['n', 8, .6]])).s(9, 3, mix([['roll', 10, 0, 2.8]], row(6, 1.5, .7))).f(10, mix([['B', 3.4, 0]], trio(7, 'm'))).pit(3.5, -1, arc(5, -.7, 1.7, 5, 1.8)).f(9, [['hog', 4.6, 0, 1.6], ['pl', 4.6, 2.6, 3], ['n', 3.6, 3.2], ['n', 4.6, 3.2], ['n', 5.6, 3.2]])
      .f(10, mix([['kan', 5, 0, 25, 0]], at(5, fly(25)))).pit(12, 0, [['pl', 3, .4, 2], ['pl', 6, 1.2, 2], ['pl', 9, .4, 2], ['S', 6, 5.2]]).f(13, mix([['L', 10.5, 0]], row(3, 6, .6))).s(8, -2.6, mix(row(7, .5, .7), row(7, .5, 2))).f(12, mix([['tu', 1, 0], ['B', 4, 0], ['c', 6, 0], ['c', 6, 1], ['mole', 8, 0], ['B', 10, 0]]))
      .f(9, [['P', 4.4, 0, 'S'], ['n', 7, .6]]).pit(4, 0, arc(6, -.6, 1.8, 5.2, 2)).f(12, [['pk', 5, 0], ['Q', 9, 3.6, 'm']]).f(12, mix([['B', 3, 0], ['mole', 5.6, 0], ['T', 8, 0], ['pl', 10, 5, 3], ['S', 10, 5.8]])).pit(4, 0, arc(6, -.6, 1.8, 5.2, 2)).f(6, [['H', 3, .7]]).arena('golem').f(5, row(3, 1, .6));
  });

  /* ===== Welt 4: Winterland ===== */
  lv('w', 'Pinguin-Bowling', function (b) {
    b.f(9, row(4, 4, .6)).f(16, mix([['peng', 4, 0, 1.2], ['peng', 7.5, 0, .8], ['peng', 9.5, 0, .8], ['peng', 11.5, 0, .8], ['c', 14, 0], ['c', 14, 1]], row(3, 5, 2.4))).hill(9, 1.8, row(6, 2, .7)).f(9, [['P', 3, 0], ['Q', 6, 3.6, 'N'], ['Q', 7, 3.6, 'n']]).pit(3.5, 0, arc(6, -.7, 1.8, 5, 1.9))
      .f(9, mix([['k1', 3, 0], ['k2', 5, 0]], [['n', 3, 1.6], ['n', 5, 2.6]])).step(1.6).f(9, [['bg', 6.5, 0, 3.2], ['pl', 3.4, 2.6, 3], ['S', 3.4, 5.8]]).s(9, -1.6, row(7, 1, .7)).f(6, [['L', 3, 0]]).pit(11, 0, mix([['zip', -1.4, 3.4, 14, .4]], row(6, 2, 2.6))).f(14, mix([['pk', 10, 0]], row(3, 5, .6)))
      .f(11, [['peng', 3, 0, 1], ['B', 6, 0], ['Q', 9, 3.6, 'G']]).f(15, mix([['bg', 13, 0, 2.6], ['peng', 5, 0, 1], ['peng', 8, 0, 1]], row(4, 4, 2.4))).s(10, 3, mix([['roll', 11, 0, 3.4]], row(7, 1.5, .7))).f(9, [['T', 4, 0], ['S', 4, 7], ['L', 7.4, 0]]).pit(4, -1.5, arc(6, -.6, 1.6, 5.2, 1.8))
      .s(6, -1.5, row(5, .5, .7)).f(9, [['P', 3, 0, 'S'], ['P', 6.6, 0]]).f(6, row(4, 1, .6));
  });
  lv('w', 'Raketen-Alarm', function (b) {
    b.room = schatz([['S', 21.4, 3.4], ['H', 5, .7]]);
    b.f(9, row(4, 4, .6)).f(12, mix([['bg', 9, 0, 3]], trio(4.5, 'm'))).pit(4, 1.4, arc(6, -.6, 2, 5.2, 1.9)).f(11, [['peng', 3, 0, 1], ['peng', 5.5, 0, .8], ['peng', 7.5, 0, .8], ['c', 9.5, 0]]).f(9, [['R', 4.5, 0, 'in']]).pit(7, 0, mix([['pl', 2, .6, 2], ['pl', 5, 1.4, 2]], [['n', 2, 1.3], ['n', 5, 2.1]])).f(8, [['R', 4, 0, 'back']])
      .f(6, [['L', 2, 0]]).f(10, mix([['kan', 5, 0, 27, -1.4]], at(5, fly(27)))).pit(14, -1.4, [['mv', 3, .2, 1.6, 0, 4.4], ['pl', 7, .6, 2], ['mv', 11, 0, 1.6, 0, 5], ['S', 7, 4.6]]).f(13, mix([['L', 10.5, 0]], row(3, 6, .6))).f(10, [['pk', 5, 0]]).f(10, mix([['Q', 4, 3.6, 'X']], row(3, 6, .6)))
      .f(20, mix(wall(2, 5), wall(3, 5), [['bg', 6, 0, 2.4], ['peng', 8.5, 0, 1], ['B', 11, 0], ['bg', 14, 0, 2.6], ['peng', 16, 0, 1], ['B', 18.4, 0]])).f(12, mix(wall(2, 5), wall(4, 3), [['c', 6, 0], ['c', 6, 1], ['c', 7, 0]], row(3, 8.5, .6))).pit(4, 0, arc(6, -.6, 1.8, 5.2, 2))
      .f(9, [['L', 2, 0], ['P', 5.4, 0, 'S']]).f(9, mix([['tu', 1.6, 0], ['peng', 5, 0, .8], ['peng', 7, 0, .8]])).pit(6, 0, arc(6, -.6, 2, 7.2, 2.4)).f(9, row(5, 2, .6));
  });
  lv('w', 'Der Rost-Bagger', function (b) {
    b.f(9, mix([['U', 5, .7], ['n', 7, .6], ['n', 8, .6]])).s(8, 2.4, mix([['roll', 9, 0, 2.8]], row(5, 1.5, .7))).f(11, mix([['peng', 4, 0, 1.4]], trio(7, 'm'))).pit(13, -1, mix([['zip', -1.4, 3.4, 16, -.6], ['S', 6, 1.7], ['bee', 9, 3.4, 1, .4]], row(3, 2, 2.4), row(3, 9, 2))).f(10, [['L', 4, 0], ['B', 7.4, 0]])
      .f(12, mix([['bg', 9.5, 0, 2.6], ['robo', 5, 0, 1.4]], row(3, 3, .6))).step(1.6).f(9, mix([['pk', 5, 0]])).step(-1.6).f(16, mix([['tu', 1.6, 0], ['c', 4, 0], ['c', 4, 1], ['robo', 6.5, 0, 1], ['B', 9, 0]], wall(12, 3), wall(13, 3))).f(10, [['Q', 5, 3.6, 'J'], ['n', 7, .6]])
      .pit(14, 0, mix([['mv', 3, .3, 1.6, 0, 4.2], ['pl', 7, 1.4, 2], ['mv', 11, .5, 1.4, 0, 4.4], ['S', 7, 6]], row(4, 1, 4), row(4, 9, 4))).f(9, [['L', 2, 0], ['Q', 6, 3.6, 'A']]).f(11, [['mole', 2.4, 0], ['peng', 5, 0, 1], ['robo', 8, 0, 1.2]]).s(10, 3, mix([['roll', 11, 0, 2.8]], row(6, 2, .7)))
      .f(10, [['P', 4, 0, 'S'], ['Q', 7.6, 3.6, 'G']]).s(9, -3, mix(row(7, 1, .7), row(7, 1, 2))).f(7, [['H', 3, .7], ['M', 5.5, .7]]).arena('rost').f(5, row(3, 1, .6));
  });
  root.Levels = W; root.WorldNames = { g: 'Blumenwiese', b: 'Große Baustelle', q: 'Steinbruch', w: 'Winterland' };
})(typeof window !== 'undefined' ? window : globalThis);
