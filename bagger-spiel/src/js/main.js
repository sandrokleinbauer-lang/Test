/* Ablauf: Laden, Menues, Spielschleife */
(function () {
  'use strict';
  var $ = function (i) { return document.getElementById(i); }, cv = $('c'), KEY = 'bagger1';
  var save = { easy: true, mus: true, sfx: true, paint: '', nuts: 0, lv: {}, q: 0 }; try { var j = JSON.parse(localStorage.getItem(KEY)); if (j) for (var k in j) save[k] = j[k]; } catch (e) { }
  function store() { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch (e) { } }
  var scr = 'boot', world = null, cur = 0, loadedTh = '', acc = 0, last = 0, paused = false, busy = false, shownHint = '', hud = {}, titleW = null, fpsN = 0, fpsT = 0, bad = 0, avg = 16.7, testMode = /[#&]test/.test(location.hash);
  var ME = window.NAME || 'Dein Held';
  var PAINTS = [['', 'Gelb', '#ffc21a', 0], ['rot', 'Rot', '#e2332b', 150], ['blau', 'Blau', '#2f7fd6', 400], ['gruen', 'Grün', '#2f9e4c', 700], ['pink', 'Pink', '#ff6fb5', 1100], ['lila', 'Lila', '#8a4fd0', 1600]];

  /* ---- Laden */
  var ver = window.BUILD || '';
  function img(u, cb) { var i = new Image(); i.onload = function () { cb(i); }; i.onerror = function () { cb(null); }; i.src = (window.EMBED && EMBED[u]) || u; }
  function tex(n, pre, cb) { if (Gfx.has(n)) { cb(); return; } img('tex/' + n + '.webp', function (i) { if (i) { var f = {}, A = ATLAS[n]; for (var k in A) f[(pre || '') + k] = A[k]; Gfx.addTex(n, i, f, n.indexOf('bg_') !== 0); } cb(); }); }
  function all(list, prog, done) { var n = list.length, m = n; if (!n) { done(); return; } list.forEach(function (f) { f(function () { n--; if (prog) prog(1 - n / m); if (!n) done(); }); }); }
  function theme(th, done) { if (loadedTh === th) { done(); return; } if (loadedTh) ['th_', 'bg_'].forEach(function (p) { if (p === 'th_') Gfx.dropTex('th_' + loadedTh); else { Gfx.dropTex('bg_' + loadedTh + 'f'); Gfx.dropTex('bg_' + loadedTh + 'm'); } }); loadedTh = th; all(['th_' + th, 'bg_' + th + 'f', 'bg_' + th + 'm'].map(function (n) { return function (c) { tex(n, '', c); }; }), bar, done); }
  var KEEP = { rot: 1, lila: 1, blau: 1 };   /* Lacke der Mutationen bleiben geladen */
  function paint(p, cb) { var o = View.hero.paint; if (o && o !== p && !KEEP[o]) Gfx.dropTex('p_' + o); View.hero.paint = ''; if (!p) { cb && cb(); return; } tex('p_' + p, p + ':', function () { View.hero.paint = p; cb && cb(); }); }
  var bossTex = ''; function extras(boss, done) { var L = ['p_rot', 'p_lila', 'p_blau'].map(function (n) { return function (c) { tex(n, n.slice(2) + ':', c); }; }); if (bossTex && bossTex !== boss) { Gfx.dropTex('b_' + bossTex); bossTex = ''; } if (boss) { bossTex = boss; L.push(function (c) { tex('b_' + boss, '', c); }); if (boss === 'rost') L.push(function (c) { tex('p_rost', 'rost:', c); }); } all(L, null, done); }
  function bar(x) { $('wp').style.transform = 'scaleX(' + Math.max(.04, x) + ')'; }

  /* ---- Bildgroesse */
  var LV = [1, .834, .667, .556, .5], ql = save.q || 0;
  function size() {
    /* Handy hochkant: Spiel um 90 Grad drehen, klappt so auch bei aktiver Drehsperre */
    var w = innerWidth, h = innerHeight, b = document.body, t = h > w && w < 700; b.classList.toggle('dreh', t); if (t) { t = w; w = h; h = t; b.style.width = w + 'px'; b.style.height = h + 'px'; b.style.left = h + 'px'; } else { b.style.width = b.style.height = b.style.left = ''; }
    var d = Math.min(2, window.devicePixelRatio || 1), ph = Math.min(1080, h * d) * LV[ql], pw = ph * w / h; if (pw > 2400) { ph *= 2400 / pw; pw = 2400; } Gfx.resize(Math.round(pw), Math.round(ph)); document.documentElement.style.fontSize = Math.min(w / 80, h / 45) + 'px'; }
  addEventListener('resize', size);
  function perf(ms) { if (testMode || document.hidden) return; fpsN++; fpsT += ms; if (fpsN < 100) return; avg = fpsT / fpsN; fpsN = fpsT = 0; if (avg > 20.5) { if (++bad >= 2 && ql < LV.length - 1) { ql++; bad = 0; save.q = ql; store(); size(); } } else bad = 0; }

  /* ---- Menues */
  var foc = null;
  function btns() { var s = $(scr); return s ? [].filter.call(s.querySelectorAll('.f'), function (b) { return b.offsetParent; }) : []; }
  function focus(b) { if (foc) foc.classList.remove('sel'); foc = b; if (b) { b.classList.add('sel'); if (scr === 'garage' && b.dataset.p !== undefined && !b.classList.contains('lock')) paint(b.dataset.p); } }
  function show(s, f) { ['title', 'map', 'garage', 'options', 'pause', 'result'].forEach(function (n) { $(n).classList.toggle('hide', n !== s); }); scr = s; $('hud').classList.toggle('hide', !(s === 'play' || s === 'pause' || s === 'result')); $('touch').classList.toggle('hide', !(s === 'play' && hasTouch)); if (s !== 'play') hint(''); focus(null); if ($(s)) focus($(f) || btns()[0]); Input.reset(); }
  function move(d) { var L = btns(); if (!L.length) return; if (!foc) { focus(L[0]); return; } var r = foc.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2, best = null, bs = 1e9; L.forEach(function (b) { if (b === foc) return; var q = b.getBoundingClientRect(), dx = q.left + q.width / 2 - x, dy = q.top + q.height / 2 - y, m = d === 'left' ? -dx : d === 'right' ? dx : d === 'up' ? -dy : dy, hz = d === 'left' || d === 'right', gap = hz ? Math.max(0, q.top - r.bottom, r.top - q.bottom) : Math.max(0, q.left - r.right, r.left - q.right), c = hz ? Math.abs(dy) : Math.abs(dx); if (m < 6) return; var s = m + gap * 3 + c * .15 + (gap > 0 ? 40 : 0); if (s < bs) { bs = s; best = b; } }); if (best) { focus(best); Snd.play('ui', .5); } }
  function on(id, f) { var b = $(id); b.addEventListener('click', function (e) { e.preventDefault(); Snd.unlock(); if (busy) return; Snd.play('ok', .6); f(); }); b.addEventListener('mouseenter', function () { if (scr !== 'play') focus(b); }); }
  Input.on(function (k) {
    Snd.unlock(); if (busy) return; if (scr === 'play') { if (k === 'menu' || k === 'back') pause(); return; } if (scr === 'boot') return;
    if (k === 'up2') k = 'up'; if (k === 'back2') k = 'back'; if (k === 'left' || k === 'right' || k === 'up' || k === 'down') move(k); else if (k === 'ok') { if (foc) foc.click(); } else if (k === 'menu') { if (scr === 'pause') resume(); } else if (k === 'back') { Snd.play('back', .5); if (scr === 'pause') resume(); else if (scr === 'map') title(); else if (scr === 'garage') { applyPaint(); title(); } else if (scr === 'options') title(); else if (scr === 'result') toMap(); else if (scr === 'title' && window.Android && Android.exit) Android.exit(); }
  });
  function wipe(txt, mid, done) { busy = true; var w = $('wipe'); $('wt').textContent = txt; bar(.04); w.className = 'no'; void w.offsetWidth; w.className = 'in'; setTimeout(function () { mid(function () { setTimeout(function () { w.className = 'out'; busy = false; Input.reset(); last = 0; done && done(); }, 180); }); }, 460); }
  function modeTxt() { $('mode-t').textContent = save.easy ? 'Leicht' : 'Normal'; $('mode-d').textContent = save.easy ? ME + ' läuft von allein, nur hüpfen' : 'Selbst steuern, mit Herzen'; $('p-mode').textContent = 'Modus: ' + (save.easy ? 'Leicht' : 'Normal'); $('o-mus').textContent = $('p-mus').textContent = 'Musik: ' + (save.mus ? 'an' : 'aus'); $('o-sfx').textContent = 'Geräusche: ' + (save.sfx ? 'an' : 'aus'); document.body.classList.toggle('easy', save.easy); }
  function setMode() { save.easy = !save.easy; store(); modeTxt(); }
  function togMus() { save.mus = !save.mus; Snd.setMusic(save.mus); store(); modeTxt(); }

  /* ---- Titelbild: Bagger faehrt durch die Wiese */
  function titleLevel() { var L = { th: 'g', S: [], items: [], pits: [], walls: [], len: 420, goal: 0 }, i; for (i = 0; i < 840; i++) { var f = function (x) { return 1.0 * Math.sin(x * .11) + .5 * Math.sin(x * .23 + 1); }; L.S.push([f(i / 2), f((i + 1) / 2)]); } var h = function (x) { return L.S[Math.floor(x * 2)][0]; }; for (i = 0; i < 40; i++) { var x = 12 + i * 10; if (i % 4 === 1) L.items.push({ t: 'cone', x: x, y: h(x), a: [] }); if (i % 4 === 2) L.items.push({ t: 'c', x: x, y: h(x), a: [] }); if (i % 4 === 3) L.items.push({ t: 'P', x: x, y: h(x), a: [] }); if (i % 4 === 0) for (var q = 0; q < 4; q++) L.items.push({ t: 'n', x: x + q, y: h(x + q) + .5, a: [] }); } return L; }
  function newTitle() { titleW = new World(titleLevel(), { easy: true, form: 1 }); titleW.goal = 1e9; titleW.p.x = 14; titleW.p.y = titleW.gh(14); world = titleW; View.setWorld(world); }
  function title() { var go = function () { modeTxt(); show('title', 'b-play'); Snd.music('m_titel'); Snd.engine(-1); }; if (world && world === titleW) { go(); return; } wipe('Zurück zum Bagger …', function (ok) { theme('g', function () { newTitle(); go(); ok(); }); }); }

  /* ---- Karte */
  function open(n) { return n % 3 === 0 || save.lv[n] || save.lv[n - 1]; }
  function buildMap() { var h = '', T = ['g', 'b', 'q', 'w']; T.forEach(function (t, i) { h += '<div class="wd"><div class="pic" style="background-image:url(' + ((window.EMBED && EMBED['ui/th_' + t + '.webp']) || 'ui/th_' + t + '.webp') + ')"></div><h2>' + WorldNames[t] + '</h2><div class="row">'; for (var j = 0; j < 3; j++) { var n = i * 3 + j, s = (save.lv[n] || {}).s || []; h += '<button class="f' + (open(n) ? '' : ' lock') + '" id="l' + n + '">' + (j + 1) + '<span>' + [0, 1, 2].map(function (q) { return '<i class="' + (s[q] ? 'on' : '') + '"></i>'; }).join('') + '</span></button>'; } h += '</div></div>'; }); $('worlds').innerHTML = h; for (var n = 0; n < 12; n++) (function (n) { on('l' + n, function () { if (open(n)) start(n); else { Snd.play('back', .6); shout('Noch gesperrt'); } }); })(n); $('mapnuts').textContent = save.nuts; }
  function map() { buildMap(); var n = 0; while (n < 11 && save.lv[n]) n++; show('map', 'l' + (cur && world !== titleW ? cur : n)); }
  function toMap() { wipe('Zur Karte …', function (ok) { theme('g', function () { newTitle(); Snd.music('m_titel'); Snd.engine(-1); paused = false; map(); if ($('l' + cur)) focus($('l' + cur)); ok(); }); }); }

  /* ---- Garage */
  function garage() { $('garnuts').textContent = save.nuts; $('paints').innerHTML = PAINTS.map(function (p) { var o = save.nuts >= p[3]; return '<button class="f' + (o ? '' : ' lock') + (save.paint === p[0] ? ' cur' : '') + '" data-p="' + p[0] + '" id="pt-' + (p[0] || 'gelb') + '"><i style="background:' + p[2] + '"></i>' + (o ? p[1] : 'ab ' + p[3]) + '</button>'; }).join(''); PAINTS.forEach(function (p) { on('pt-' + (p[0] || 'gelb'), function () { if (save.nuts < p[3]) { Snd.play('back', .5); return; } save.paint = p[0]; store(); applyPaint(); if (world) world.p.happy = 1.5; Snd.play('power', .7); [].forEach.call($('paints').children, function (b) { b.classList.toggle('cur', b.dataset.p === p[0]); }); }); }); show('garage', 'pt-' + (save.paint || 'gelb')); }
  function applyPaint() { if (View.hero.paint !== save.paint) paint(save.paint); }

  /* ---- Spiel */
  function start(n) { cur = n; var d = Levels[n]; wipe(WorldNames[d.th] + ' ' + (n % 3 + 1) + ': ' + d.name, function (ok) { theme(d.th, function () { applyPaint(); var L = d.make(), c = n % 3 && save.c && save.c[n] || {}; extras(L.boss && L.boss.k, function () { world = new World(L, { easy: save.easy, form: c.f, mut: c.m, lastMut: c.l }); View.setWorld(world); paused = false; hud = {}; show('play'); hudUp(); mu = 'm_' + d.th; Snd.music(mu); if (L.boss) Snd.pre('m_boss'); Snd.pre('m_mega'); Snd.duck(false); shownHint = ''; ok(); }); }); }, function () { shout('Los!'); Snd.play(world.p.form ? 'honk' : 'pfiff', .7); }); }
  var mu = '';
  function pause() { if (busy || !world || world.done) return; paused = true; Snd.duck(true); Snd.engine(-1); Snd.play('ui', .6); modeTxt(); show('pause', 'p-go'); }
  function resume() { paused = false; Snd.duck(false); show('play'); if (world.easy !== save.easy) world.easy = save.easy; hud = {}; last = 0; }
  function shout(t) { var s = $('shout'); s.textContent = t; s.classList.remove('go'); void s.offsetWidth; s.classList.add('go'); }
  function hint(t) { if (t === shownHint) return; shownHint = t; $('hint').innerHTML = t.replace('Springen</kbd> springen', 'Springen</kbd>'); $('hint').classList.toggle('hide', !t); }
  function hudUp() {
    var p = world.p, g = world.got, hk = world.easy ? (p.helm ? 'E' : 'e') : p.hearts + (p.helm ? 'h' : ''); if (hud.h !== hk) { hud.h = hk; var s = ''; if (!world.easy) for (var i = 0; i < Math.max(3, p.hearts); i++) s += '<i class="' + (i < p.hearts ? '' : 'off') + '"></i>'; if (p.helm) s += '<i class="helm"></i>'; $('hearts').innerHTML = s; }
    if (hud.n !== g.nuts) { hud.n = g.nuts; $('hn').textContent = g.nuts; } var st = [0, 1, 2].map(function (i) { return world.starGot[i] ? 1 : 0; }).join(''); if (hud.s !== st) { hud.s = st; [].forEach.call($('hstars').children, function (e, i) { e.className = st[i] === '1' ? 'on' : ''; }); }
    var m = p.mut, mk = (m.gun ? 'g' : '') + (m.arm ? 'a' : '') + (m.jet ? 'j' : '') + (p.mega > 0 ? 'X' : ''); if (hud.m !== mk) { hud.m = mk; $('muts').innerHTML = (m.gun ? '<i class="gun"></i>' : '') + (m.arm ? '<i class="arm"></i>' : '') + (m.jet ? '<i class="jet"></i>' : '') + (p.mega > 0 ? '<i class="mega"></i><s><u></u></s>' : ''); } if (p.mega > 0) { var mb = $('muts').querySelector('u'); if (mb) mb.style.transform = 'scaleX(' + (p.mega / 10).toFixed(2) + ')'; }
    var b = world.boss, bk = b && world.lock ? b.hp : -1; if (hud.b !== bk) { hud.b = bk; $('boss').classList.toggle('hide', bk < 0); if (b) { $('boss-n').textContent = BN[b.k]; $('boss-b').style.transform = 'scaleX(' + Math.max(0, b.hp / b.max) + ')'; } }
    if (p.x > world.len) return; var pr = Math.round(Math.max(0, Math.min(1, p.x / world.goal)) * 100); if (hud.p !== pr) { hud.p = pr; $('prog').firstElementChild.style.transform = 'scaleX(' + pr / 100 + ')'; }
  }
  var BN = { king: 'Maulwurf-König', walze: 'Dampfwalze Walburga', golem: 'Steingolem', rost: 'Der Rost-Bagger' }, MN = { gun: 'KANONEN-BAGGER!', arm: 'KRAKEN-BAGGER!', jet: 'RAKETEN-BAGGER!' };
  var NAMES = { remote: ['OK', '▼', '▶', '◀'], key: ['Leertaste', '↓', '→', '←'], pad: ['✕', '□', '▶', '◀'], touch: ['Springen', 'Aktion', '▶', '◀'] };
  function hints() {
    if (cur > 2 || world.state !== 'play') { hint(''); return; } var N = NAMES[Input.source()] || NAMES.key, x = world.p.x, K = function (i) { return '<kbd>' + N[i] + '</kbd>'; }, t = '', e = world.easy, bag = world.p.form, m = world.p.mut, H = cur ? [] : e ?
      [[8, 13, K(0) + ' zum Hüpfen'], [13, 21, 'Von unten gegen die ?-Blöcke springen!'], [31, 37, 'Geschaufelt wird von allein!'], [37, 44, 'Zweimal ' + K(0) + ' für den Salto'], [74, 82, 'Oh! Was rumpelt da im Paket?'], [96, 103, 'Lila ?-Blöcke verwandeln den Bagger!']] :
      [[0, 7, Input.source() === 'remote' ? K(2) + ' loslaufen, ' + K(3) + ' anhalten' : K(2) + ' laufen, ' + K(0) + ' springen'], [7, 13, K(0) + ' springen, in der Luft nochmal: Salto!'], [13, 21, 'Von unten gegen die ?-Blöcke springen!'], [30, 38, K(1) + ' im Stehen: Schaufel'], [44, 51, K(1) + ' im Laufen: Purzelbaum'], [62, 70, 'In der Luft ' + K(1) + ': Po-Bombe!'], [74, 82, 'Hau das Paket mit ' + K(1) + ' auf!'], [96, 103, 'Lila ?-Blöcke verwandeln den Bagger!'], [103, 112, bag && m.gun ? K(1) + ' schießt!' : '']];
    H.forEach(function (h) { if (x > h[0] && x < h[1]) t = h[2]; }); if (cur === 1 && x > 77 && x < 83 && !e) t = 'Auf die Röhre springen und ' + K(1); if (cur === 2 && world.lock && world.boss.st === 'up' && !e) t = 'Spring dem König auf den Kopf!'; hint(t);
  }
  var SF = { jump: ['jump', .55], jump2: ['jump2', .6], land: ['land', .5], slam: ['slam', 1], dig: ['dig', .5], sand: ['sand', .9], scrape: ['scrape', .5], crate: ['crate', .8], rock: ['rock', .9], crack: ['crack', .8], boing: ['boing', .8], bonk: ['bonk', .8], hurt: ['hurt', .8], helmoff: ['hurt', .6], die: ['die', .8], check: ['check', .8], mole: ['mole', .5], cone: ['cone', .7], splash: ['splash', .8], balloon: ['balloon', .7], star: ['star', .9], power: ['power', .8], found: ['power', .5], horn: ['horn', .9], fanfare: ['fanfare', .9], load: ['sand', 1], thud: ['land', .5], respawn: ['balloon', .6], jump3: ['pfiff', .7], walljump: ['jump2', .7], roll: ['roll', .8], swing: ['roll', .5], miss: ['land', .25], block: ['block', .8], brick: ['brick', .8], paket: ['crate', 1], kick: ['kick', .9], combo: ['combo', .7], bye: ['bye', .9], demut: ['demut', .9], call: ['pfiff', .8], key: ['key', .9], bagger: ['bagger', 1], remount: ['honk', .8], honk: ['honk', .35], mutate: ['mutate', 1], mega: ['mega', 1], shrink: ['shrink', .8], poof: ['shrink', .4],
    shoot: ['gunshot', .7], billshot: ['gunshot', .5], whirl: ['whirl', .9], launch: ['launch', 1], kin: ['pipe', .5], zip: ['zip', .9], turbo: ['launch', .5], pipe: ['pipe', .9], boss: ['bossin', 1], kling: ['kling', .6], bosshit: ['bosshit', 1], bossdead: ['boom', 1], bossboom: ['boom', .6], bossend: ['fanfare', .9], rumble: ['sand', .3], throw: ['roll', .6], revgo: ['rev', 1], crash: ['boom', .9], quake: ['boom', .7] };
  function events(silent) { var E = world.ev; for (var i = 0; i < E.length; i++) { var e = E[i]; View.event(e); if (silent) continue; if (e.t === 'nut') Snd.nut(); else if (e.t === 'land' && e.d < 4) { } else if (SF[e.t]) Snd.play(SF[e.t][0], SF[e.t][1], .94 + Math.random() * .12); if (e.t === 'star') shout(['Stern!', 'Super!', 'Spitze!'][Math.min(2, world.got.stars - 1)]); if (e.t === 'power') { var pw = { H: 'Extra-Herz!', U: 'Helm auf!', M: 'Magnet!' }[e.d]; if (pw) shout(pw); }
      if (e.t === 'bagger') shout('BAGGER!'); if (e.t === 'bye') shout('Fang den Bagger!'); if (e.t === 'combo' && e.d > 2) shout('Kombo x' + e.d + '!'); if (e.t === 'jump3') shout('Supersprung!'); if (e.t === 'bonus') shout('Schatzhöhle!'); if (e.t === 'remount') shout('Hab dich!');
      if (e.t === 'mutate') { var q = world.p.mut, c = (q.gun ? 1 : 0) + (q.arm ? 1 : 0) + (q.jet ? 1 : 0); shout(c === 3 ? 'ULTRA-BAGGER!!!' : c === 2 ? 'SUPER-MUTATION!' : MN[e.d]); }
      if (e.t === 'mega') { shout('MEGA-BAGGER!'); if (!world.lock) Snd.music('m_mega'); } if (e.t === 'shrink' && !world.lock) Snd.music(mu); if (e.t === 'boss') { shout(BN[e.d] + '!'); Snd.music('m_boss'); } if (e.t === 'bossend') { shout('Besiegt!'); Snd.music(mu); } if (e.t === 'bossoff') Snd.music(mu); if (e.t === 'goal') { Snd.duck(true); hint(''); } if (e.t === 'done') setTimeout(result, 900); } E.length = 0; }
  function result() {
    if (scr !== 'play') return; var o = save.lv[cur] || { s: [], n: 0 }, i, s = [0, 1, 2].map(function (i) { return !!(o.s[i] || world.starGot[i]); }), was = save.nuts; save.nuts += world.got.nuts; save.lv[cur] = { s: s, n: Math.max(o.n, world.got.nuts) }; save.c = save.c || {}; if (cur % 3 < 2) save.c[cur + 1] = { f: world.p.form, m: world.p.mut, l: world.p.lastMut }; store();
    var un = PAINTS.filter(function (p) { return p[3] > was && p[3] <= save.nuts; })[0]; $('r-t').textContent = cur === 11 ? 'Alles geschafft!' : ['Gut gebaggert!', 'Gut gebaggert!', 'Super gebaggert!', 'Bagger-Meister!'][world.got.stars]; $('r-n').textContent = world.got.nuts; $('r-x').textContent = un ? 'Neuer Lack in der Garage: ' + un[1] + '!' : ''; [].forEach.call($('r-stars').children, function (e) { e.className = ''; }); $('r-next').classList.toggle('hide', cur === 11); show('result', cur === 11 ? 'r-map' : 'r-next');
    for (i = 0; i < 3; i++) (function (i) { if (world.starGot[i]) setTimeout(function () { $('r-stars').children[i].className = 'on'; Snd.play('star', .7, 1 + i * .12); }, 350 + i * 420); })(i); Snd.duck(false);
  }
  function inp() {
    var h = Input.held, e = Input.hit, src = Input.source(), rem = src === 'remote', air = !world.p.gr, easy = world.easy, I = { l: h('left'), r: h('right'), jump: e('ok') || e('up') || e('back2') || (easy && rem && e('right')), hold: h('ok') || h('up') || h('back2'), full: rem || easy || src === 'touch', latch: rem && !easy, lp: e('left'), rp: e('right') };
    if (e('down')) { if (air) I.stomp = true; else { I.dig = true; I.down = true; } } if (e('dig')) I.dig = true; if (e('honk')) { Snd.play('honk', .8); world.p.happy = .7; } return I;
  }
  var STEP = 1 / 60, jt = 0;
  function loop(now) {
    requestAnimationFrame(loop); if (!world || scr === 'boot' || window.FREEZE) return; var ms = last ? now - last : 16.7; last = now; if (ms > 250) ms = 16.7; perf(ms); Input.poll();
    var dt = ms / 1000; if (Math.abs(ms - 16.7) < 3.4) dt = STEP; if (paused) { View.frame(0, null); Input.clear(); return; }
    tick(dt);
  }
  function tick(dt) {
    var T = world === titleW, I = null; acc += dt; var n = 0; if (!T && scr === 'play' && !busy) I = inp();
    while (acc >= STEP - 1e-4 && n < 4) { if (T) { world.step(STEP, {}); if (world.p.x > 400) { newTitle(); } } else world.step(STEP, I || {}); acc -= STEP; n++; if (I) { I.jump = I.dig = I.down = I.stomp = I.lp = I.rp = false; } } if (n === 4) acc = 0; if (n) Input.clear();
    events(T); View.frame(dt, T ? { fix: 1, z: 2.2, dx: scr === 'map' ? -1.4 : -2.25, dy: 1.62 } : null);
    if (!T) { hudUp(); hints(); Snd.engine(scr === 'play' && (world.p.form || world.state === 'mount') ? Math.min(1.3, Math.abs(world.p.vx) / 6 + (world.p.mega > 0 ? .4 : 0)) : -1); if (world.p.jet && (jt -= dt) < 0) { jt = .09; Snd.play('jetp', .6); } }
  }
  /* ---- Start */
  on('b-play', map); on('b-mode', setMode); on('b-gar', garage); on('b-opt', function () { modeTxt(); show('options'); }); on('b-exit', function () { if (window.Android) Android.exit(); });
  on('b-garok', function () { applyPaint(); title(); }); on('b-optok', title); on('o-mus', togMus); on('o-sfx', function () { save.sfx = !save.sfx; Snd.setSfx(save.sfx); store(); modeTxt(); }); var rs = 0; on('o-reset', function () { if (!rs) { rs = 1; $('o-reset').textContent = 'Wirklich löschen? Nochmal drücken'; setTimeout(function () { rs = 0; $('o-reset').textContent = 'Spielstand löschen'; }, 4000); } else { save.nuts = 0; save.lv = {}; save.paint = ''; store(); applyPaint(); rs = 0; $('o-reset').textContent = 'Gelöscht'; } });
  on('p-go', resume); on('p-re', function () { start(cur); }); on('p-mode', setMode); on('p-mus', togMus); on('p-map', toMap); on('r-next', function () { start(Math.min(11, cur + 1)); }); on('r-re', function () { start(cur); }); on('r-map', toMap);
  var hasTouch = 'ontouchstart' in window && !(window.TVREMOTE) && Math.min(screen.width, screen.height) < 1100 && navigator.maxTouchPoints > 0; if (hasTouch) document.body.classList.add('finger'); Input.bindTouch($('t-l'), 'left'); Input.bindTouch($('t-r'), 'right'); Input.bindTouch($('t-j'), 'ok'); Input.bindTouch($('t-d'), 'down'); $('t-p').addEventListener('click', pause);
  document.addEventListener('visibilitychange', function () { if (document.hidden) { Snd.pause(); if (scr === 'play') pause(); } else { Snd.resume(); last = 0; } });
  addEventListener('pointerdown', function () { Snd.unlock(); });
  window.App = { pause: function () { if (scr === 'play') pause(); Snd.pause(); }, resume: function () { Snd.resume(); }, start: start, get world() { return world; }, get scr() { return scr; }, tick: tick, save: save, perf: function () { return { avg: avg, ql: ql, calls: Gfx.stats.calls, quads: Gfx.stats.quads, gl: Gfx.isGL(), snd: Snd.state(), snds: Snd.loaded() }; }, result: result };
  if (window.Android) $('b-exit').classList.remove('hide');
  Gfx.init(cv, /c2d/.test(location.hash)); size(); modeTxt(); Snd.setMusic(save.mus); Snd.setSfx(save.sfx); Snd.init(); loadedTh = 'g';
  all(['common', 'hero', 'kid', 'extra', 'th_g', 'bg_gf', 'bg_gm'].map(function (n) { return function (c) { tex(n, '', c); }; }), bar, function () { paint(save.paint, function () { newTitle(); var ready = function () { modeTxt(); show('title', 'b-play'); Snd.music('m_titel'); $('wipe').className = 'out'; requestAnimationFrame(loop); if (window.Android && Android.ready) Android.ready(); }; if (document.fonts && document.fonts.ready) { var d = 0, go = function () { if (!d) { d = 1; ready(); } }; document.fonts.ready.then(go); setTimeout(go, 1500); } else ready(); }); });
})();
