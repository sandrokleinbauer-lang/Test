/* Eingabe: Tastatur, Fernbedienung, Gamepad, Touch. Die TV-App meldet Tasten ueber TV.key(name, gedrueckt, quelle). */
var Input = (function () {
  'use strict';
  var h = {}, edge = {}, src = 'key', cb = null, native = false, touch = false;
  if (window.Android && Android.tv) window.TVREMOTE = !!Android.tv();
  var MAP = { ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down', Enter: 'ok', ' ': 'ok', Spacebar: 'ok', Escape: 'back', Backspace: 'back', GoBack: 'back', XF86Back: 'back', a: 'left', d: 'right', w: 'up', s: 'down', x: 'dig', Control: 'dig', b: 'dig', p: 'menu', h: 'honk', MediaPlayPause: 'menu', ContextMenu: 'menu', Shift: 'dig' };
  var CODE = { 37: 'left', 38: 'up', 39: 'right', 40: 'down', 13: 'ok', 32: 'ok', 27: 'back', 8: 'back', 461: 'back', 10009: 'back', 4: 'back', 21: 'left', 22: 'right', 19: 'up', 20: 'down', 23: 'ok', 415: 'menu', 19463: 'menu', 10252: 'menu' };
  function set(k, d, s) { if (d) { if (h[k]) return; h[k] = true; edge[k] = true; src = s; if (cb) cb(k); } else h[k] = false; }
  addEventListener('keydown', function (e) { var k = MAP[e.key] || MAP[(e.key || '').toLowerCase()] || CODE[e.keyCode]; if (!k) return; e.preventDefault(); if (e.repeat) return; set(k, true, window.TVREMOTE ? 'remote' : 'key'); }, { passive: false });
  addEventListener('keyup', function (e) { var k = MAP[e.key] || MAP[(e.key || '').toLowerCase()] || CODE[e.keyCode]; if (k) { e.preventDefault(); set(k, false); } });
  addEventListener('blur', function () { h = {}; });
  var PB = { 0: 'ok', 1: 'back2', 2: 'dig', 3: 'dig', 4: 'honk', 5: 'honk', 6: 'dig', 7: 'dig', 8: 'menu', 9: 'menu', 12: 'up', 13: 'down', 14: 'left', 15: 'right' }, was = {};
  function poll() {
    if (native || !navigator.getGamepads) return; var L; try { L = navigator.getGamepads(); } catch (e) { return; }
    for (var g = 0; g < L.length; g++) { var p = L[g]; if (!p || !p.connected) continue; var now = {}, i; for (i in PB) if (p.buttons[i] && p.buttons[i].pressed) now[PB[i]] = 1; var x = p.axes[0] || 0, y = p.axes[1] || 0; if (x < -.45) now.left = 1; if (x > .45) now.right = 1; if (y < -.6) now.up2 = 1; if (y > .6) now.down = 1; for (i in now) if (!was[i]) set(i, true, 'pad'); for (i in was) if (!now[i]) set(i, false); was = now; break; }
  }
  window.TV = { key: function (k, d, s) { native = true; set(k, !!d, s || 'remote'); }, native: function () { native = true; window.TVREMOTE = true; } };
  function bindTouch(el, k) { var on = function (e) { e.preventDefault(); touch = true; el.classList.add('on'); set(k, true, 'touch'); }, off = function (e) { e.preventDefault(); el.classList.remove('on'); set(k, false); }; el.addEventListener('touchstart', on, { passive: false }); el.addEventListener('touchend', off, { passive: false }); el.addEventListener('touchcancel', off, { passive: false }); el.addEventListener('mousedown', on); el.addEventListener('mouseup', off); el.addEventListener('mouseleave', off); }
  return { held: function (k) { return !!h[k]; }, hit: function (k) { var e = edge[k]; return !!e; }, clear: function () { edge = {}; }, reset: function () { h = {}; edge = {}; }, poll: poll, source: function () { return src; }, on: function (f) { cb = f; }, bindTouch: bindTouch, set: set };
})();
