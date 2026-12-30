/* Ton: Musikschleifen und Geraeusche ueber WebAudio */
var Snd = (function () {
  'use strict';
  var C, mg, sg, buf = {}, cur = null, want = null, timer = 0, mus = true, sfx = true, motor, last = {}, base = '', nutN = 0, nutT = 0;
  var FX = 'jump jump2 nut0 nut1 nut2 nut3 nut4 nut5 star power land slam dig sand scrape crate rock crack boing bonk hurt die check ui ok back mole cone splash balloon horn honk fanfare motor mutate key combo gunshot whirl roll kick boom block brick bossin bosshit launch pfiff zip pipe jetp kling rev bye bagger mega shrink demut'.split(' ');
  function get(u, cb) { var emb = window.EMBED && window.EMBED[u]; if (emb) { var s = atob(emb.split(',')[1]), a = new Uint8Array(s.length); for (var i = 0; i < s.length; i++) a[i] = s.charCodeAt(i); cb(a.buffer); return; } var x = new XMLHttpRequest(); x.open('GET', base + u); x.responseType = 'arraybuffer'; x.onload = function () { if (x.response && x.response.byteLength) cb(x.response); }; x.onerror = function () { }; x.send(); }
  function load(k, u) { get(u, function (b) { try { C.decodeAudioData(b, function (d) { buf[k] = d; if (want === k) music(k); if (k === 'motor') startMotor(); }, function () { }); } catch (e) { } }); }
  function init() {
    var A = window.AudioContext || window.webkitAudioContext; if (!A || C) return; try { C = new A(); } catch (e) { return; }
    mg = C.createGain(); sg = C.createGain(); mg.gain.value = mus ? .5 : 0; sg.gain.value = sfx ? .8 : 0; mg.connect(C.destination); sg.connect(C.destination);
    FX.forEach(function (k) { load(k, 'audio/' + k + '.wav'); }); load('m_titel', 'audio/m_titel.mp3');
  }
  function unlock() { if (C && C.state === 'suspended') C.resume(); }
  function play(k, v, rate, pan) { if (!C || !sfx || !buf[k] || C.state !== 'running') return; var n = C.currentTime; if (last[k] && n - last[k] < .045) return; last[k] = n; var s = C.createBufferSource(), g = C.createGain(); s.buffer = buf[k]; s.playbackRate.value = rate || 1; g.gain.value = v === undefined ? 1 : v; s.connect(g); g.connect(sg); s.start(); }
  function nut() { if (!C) return; var n = C.currentTime; nutN = n - nutT < .9 ? nutN + 1 : 0; nutT = n; play('nut' + Math.min(5, nutN % 8 > 5 ? 10 - nutN % 8 : nutN % 8), .5); }
  function stopM() { clearTimeout(timer); if (cur) { var c = cur; cur = null; c.g.gain.setTargetAtTime(0, C.currentTime, .15); c.src.forEach(function (s) { try { s.stop(C.currentTime + .8); } catch (e) { } }); } }
  function music(k) {
    want = k; if (!C) return; if (cur && cur.k === k) return; if (!k) { stopM(); return; } if (!buf[k]) { if (!buf['_' + k]) { buf['_' + k] = 1; if (k !== 'm_titel') load(k, 'audio/' + k + '.mp3'); } return; }
    stopM(); var g = C.createGain(); g.connect(mg); var L = (window.MUSLEN || {})[k] || buf[k].duration, me = cur = { k: k, g: g, src: [], t: C.currentTime + .06 };
    (function next() { if (cur !== me) return; while (me.t < C.currentTime + 6) { var s = C.createBufferSource(); s.buffer = buf[k]; s.connect(g); s.start(me.t); me.src.push(s); if (me.src.length > 3) me.src.shift(); me.t += L; } timer = setTimeout(next, 2500); })();
  }
  function startMotor() { if (motor || !buf.motor) return; motor = { s: C.createBufferSource(), g: C.createGain() }; motor.s.buffer = buf.motor; motor.s.loop = true; motor.g.gain.value = 0; motor.s.connect(motor.g); motor.g.connect(sg); motor.s.start(); }
  function engine(v) { if (!motor) return; motor.g.gain.setTargetAtTime(v < 0 ? 0 : .05 + .13 * v, C.currentTime, .12); motor.s.playbackRate.setTargetAtTime(.8 + .75 * Math.max(0, v), C.currentTime, .15); }
  function pre(k) { if (C && !buf[k] && !buf['_' + k]) { buf['_' + k] = 1; load(k, 'audio/' + k + '.mp3'); } }
  return { init: init, pre: pre, unlock: unlock, play: play, nut: nut, music: music, engine: engine, duck: function (x) { if (C) mg.gain.setTargetAtTime(mus ? (x ? .16 : .5) : 0, C.currentTime, .2); }, pause: function () { if (C && C.state === 'running') C.suspend(); }, resume: unlock,
    setMusic: function (b) { mus = b; if (C) mg.gain.setTargetAtTime(b ? .5 : 0, C.currentTime, .1); }, setSfx: function (b) { sfx = b; if (C) sg.gain.setTargetAtTime(b ? .8 : 0, C.currentTime, .05); }, state: function () { return C ? C.state : 'none'; }, loaded: function () { return Object.keys(buf).length; } };
})();
