/* Grafik: Sprite-Batcher (WebGL, sonst Canvas 2D). Farben mit vormultipliziertem Alpha. */
var Gfx = (function () {
  'use strict';
  var cv, gl, c2, prog, buf, ibuf, tex = {}, imgs = {}, A = {}, MAXQ = 3000, F32, U8, n = 0, cur = null, uT, W = 1280, H = 720, RS = 1;
  var tint = [1, 1, 1], stats = { calls: 0, quads: 0 };
  var VS = 'attribute vec2 p;attribute vec2 u;attribute vec4 c;uniform vec2 r;varying vec2 v;varying vec4 k;void main(){v=u;k=c;gl_Position=vec4(p.x*r.x-1.,1.-p.y*r.y,0.,1.);}';
  var FS = 'precision mediump float;varying vec2 v;varying vec4 k;uniform sampler2D t;void main(){gl_FragColor=texture2D(t,v)*k;}';
  function sh(t, s) { var o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; }
  function setup() {
    prog = gl.createProgram(); gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS));
    ['p', 'u', 'c'].forEach(function (a, i) { gl.bindAttribLocation(prog, i, a); }); gl.linkProgram(prog); gl.useProgram(prog);
    buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, F32.byteLength, gl.DYNAMIC_DRAW);
    var ix = new Uint16Array(MAXQ * 6); for (var i = 0, j = 0; i < MAXQ; i++) { var b = i * 4; ix[j++] = b; ix[j++] = b + 1; ix[j++] = b + 2; ix[j++] = b; ix[j++] = b + 2; ix[j++] = b + 3; }
    ibuf = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ibuf); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, ix, gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.enableVertexAttribArray(1); gl.enableVertexAttribArray(2);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 20, 0); gl.vertexAttribPointer(1, 2, gl.FLOAT, false, 20, 8); gl.vertexAttribPointer(2, 4, gl.UNSIGNED_BYTE, true, 20, 16);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.disable(gl.DEPTH_TEST); uT = gl.getUniformLocation(prog, 'r');
  }
  function init(canvas, forceC2) {
    cv = canvas; F32 = new Float32Array(MAXQ * 20); U8 = new Uint8Array(F32.buffer);
    var o = { alpha: false, antialias: false, depth: false, stencil: false, premultipliedAlpha: true, preserveDrawingBuffer: false, powerPreference: 'high-performance' };
    if (!forceC2) try { gl = cv.getContext('webgl', o) || cv.getContext('experimental-webgl', o); } catch (e) { gl = null; }
    if (gl) {
      setup();
      cv.addEventListener('webglcontextlost', function (e) { e.preventDefault(); }, false);
      cv.addEventListener('webglcontextrestored', function () { setup(); resize(cv.width, cv.height); Object.keys(imgs).forEach(function (k) { upload(k); }); }, false);
    } else c2 = cv.getContext('2d', { alpha: false });
    return !!gl;
  }
  function pot(v) { return (v & (v - 1)) === 0; }
  function upload(k) {
    var im = imgs[k]; if (!gl) return;
    var t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im);
    var mip = im._mip && pot(im.width) && pot(im.height); if (mip) gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    tex[k] = t; cur = null;
  }
  function addTex(k, im, frames, mip) { im._mip = mip; imgs[k] = im; upload(k); for (var f in frames) { var a = frames[f]; A[f] = { t: k, x: a[0], y: a[1], w: a[2], h: a[3], ox: a[4], oy: a[5], k: a[6], iw: im.width, ih: im.height }; } }
  function dropTex(k) { if (gl && tex[k]) gl.deleteTexture(tex[k]); delete tex[k]; delete imgs[k]; for (var f in A) if (A[f].t === k) delete A[f]; if (cur === k) cur = null; }
  function resize(w, h) { cv.width = w; cv.height = h; H = 720; W = 720 * w / h; RS = h / 720; if (gl) { gl.viewport(0, 0, w, h); gl.useProgram(prog); gl.uniform2f(uT, 2 / W, 2 / H); } }
  function flush() {
    if (!n) return; if (gl) { gl.bufferSubData(gl.ARRAY_BUFFER, 0, n === MAXQ ? F32 : F32.subarray(0, n * 20)); gl.drawElements(gl.TRIANGLES, n * 6, gl.UNSIGNED_SHORT, 0); }
    stats.calls++; stats.quads += n; n = 0;
  }
  function begin(r, g, b) { stats.calls = stats.quads = 0; if (gl) { gl.clearColor(r, g, b, 1); gl.clear(gl.COLOR_BUFFER_BIT); } else { c2.setTransform(1, 0, 0, 1, 0, 0); c2.globalAlpha = 1; c2.fillStyle = 'rgb(' + [r * 255 | 0, g * 255 | 0, b * 255 | 0] + ')'; c2.fillRect(0, 0, cv.width, cv.height); } }
  /* Viereck: Ecke (x,y) + Kante (ax,ay) entlang u + Kante (bx,by) entlang v. col = [r,g,b] Faktor oben, col2 unten, add = additiv */
  function quad(t, sx, sy, sw, sh_, x, y, ax, ay, bx, by, al, col, col2, add) {
    var im = imgs[t]; if (!im) return;
    if (!gl && col && sw === 6 && sh_ === 6) {   /* einfarbige Flaeche mit Verlauf */
      var rgb = function (c) { return 'rgb(' + Math.min(255, c[0] * 255 | 0) + ',' + Math.min(255, c[1] * 255 | 0) + ',' + Math.min(255, c[2] * 255 | 0) + ')'; }, gr = rgb(col); if (col2) { gr = c2.createLinearGradient(0, 0, 0, 1); gr.addColorStop(0, rgb(col)); gr.addColorStop(1, rgb(col2)); }
      c2.setTransform(ax * RS, ay * RS, bx * RS, by * RS, x * RS, y * RS); c2.globalAlpha = al; c2.fillStyle = gr; c2.fillRect(0, 0, 1, 1); return;
    }
    if (!gl) {
      c2.setTransform(ax / sw * RS, ay / sw * RS, bx / sh_ * RS, by / sh_ * RS, x * RS, y * RS); c2.globalAlpha = Math.max(0, Math.min(1, al)); if (add) c2.globalCompositeOperation = 'lighter';
      c2.drawImage(im, sx, sy, sw, sh_, 0, 0, sw, sh_); if (add) c2.globalCompositeOperation = 'source-over'; return;
    }
    if (cur !== t) { flush(); gl.bindTexture(gl.TEXTURE_2D, tex[t]); cur = t; } if (n >= MAXQ) flush();
    var o = n * 20, q = n * 80, iw = im.width, ih = im.height, u0 = sx / iw, v0 = sy / ih, u1 = (sx + sw) / iw, v1 = (sy + sh_) / ih, a = al * 255;
    var r = (col ? col[0] : 1) * tint[0] * a, g = (col ? col[1] : 1) * tint[1] * a, b = (col ? col[2] : 1) * tint[2] * a, c = col2 || col, r2 = (c ? c[0] : 1) * tint[0] * a, g2 = (c ? c[1] : 1) * tint[1] * a, b2 = (c ? c[2] : 1) * tint[2] * a;
    if (r > 255) r = 255; if (g > 255) g = 255; if (b > 255) b = 255; if (r2 > 255) r2 = 255; if (g2 > 255) g2 = 255; if (b2 > 255) b2 = 255; if (add) a = 0;
    F32[o] = x; F32[o + 1] = y; F32[o + 2] = u0; F32[o + 3] = v0; U8[q + 16] = r; U8[q + 17] = g; U8[q + 18] = b; U8[q + 19] = a;
    F32[o + 5] = x + ax; F32[o + 6] = y + ay; F32[o + 7] = u1; F32[o + 8] = v0; U8[q + 36] = r; U8[q + 37] = g; U8[q + 38] = b; U8[q + 39] = a;
    F32[o + 10] = x + ax + bx; F32[o + 11] = y + ay + by; F32[o + 12] = u1; F32[o + 13] = v1; U8[q + 56] = r2; U8[q + 57] = g2; U8[q + 58] = b2; U8[q + 59] = a;
    F32[o + 15] = x + bx; F32[o + 16] = y + by; F32[o + 17] = u0; F32[o + 18] = v1; U8[q + 76] = r2; U8[q + 77] = g2; U8[q + 78] = b2; U8[q + 79] = a; n++;
  }
  /* Sprite mit Ursprung auf (x,y) in Bildschirmpunkten; s = Punkte je Kachel */
  function spr(f, x, y, s, rot, fx, fy, al, col, add) {
    var a = A[f]; if (!a) return; var k = s / a.k, sx = k * (fx === undefined ? 1 : fx), sy = k * (fy === undefined ? 1 : fy), c = 1, d = 0; if (rot) { c = Math.cos(rot); d = Math.sin(rot); }
    var ox = -a.ox * sx, oy = -a.oy * sy, w = a.w * sx, h = a.h * sy;
    quad(a.t, a.x, a.y, a.w, a.h, x + ox * c - oy * d, y + ox * d + oy * c, w * c, w * d, -h * d, h * c, al === undefined ? 1 : al, col, null, add);
  }
  /* Sprite ueber 2x3-Matrix (Quell-Pixel -> Bildschirm) */
  function sprM(f, m, al, col) { var a = A[f]; if (!a) return; var x = -a.ox, y = -a.oy; quad(a.t, a.x, a.y, a.w, a.h, m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5], m[0] * a.w, m[1] * a.w, m[2] * a.h, m[3] * a.h, al === undefined ? 1 : al, col); }
  return { init: init, addTex: addTex, dropTex: dropTex, resize: resize, begin: begin, flush: flush, quad: quad, spr: spr, sprM: sprM, frames: A, stats: stats, setTint: function (r, g, b) { tint[0] = r; tint[1] = g; tint[2] = b; }, get W() { return W; }, get H() { return H; }, has: function (k) { return !!imgs[k]; }, isGL: function () { return !!gl; } };
})();
