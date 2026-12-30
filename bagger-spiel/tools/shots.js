// Spielt im Browser und macht Bilder. node shots.js <zielordner> <szene>...
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const W = path.join(__dirname, '../dist/web'), MT = { html: 'text/html', js: 'text/javascript', css: 'text/css', webp: 'image/webp', wav: 'audio/wav', mp3: 'audio/mpeg', woff2: 'font/woff2' };
(async () => {
  const srv = http.createServer((q, r) => { const f = path.join(W, q.url === '/' ? 'index.html' : decodeURIComponent(q.url.split('?')[0])); if (!fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': MT[f.split('.').pop()] }); fs.createReadStream(f).pipe(r); }).listen(0); const port = srv.address().port;
  const out = process.argv[2], sc = process.argv.slice(3); const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'] }); const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
  p.on('pageerror', e => console.log('FEHLER', e.message, (e.stack || '').split('\n')[1])); p.on('console', m => { if (m.type() === 'error') console.log('KONSOLE', m.text()); });
  await p.goto(`http://localhost:${port}/#test${process.env.C2D ? 'c2d' : ''}`); await p.waitForFunction(() => window.App && App.scr === 'title', null, { timeout: 30000 }); await p.waitForTimeout(700);
  for (const s of sc) {
    const [k, a, x, n] = s.split(':');
    if (k === 'title') { }
    if (k === 'map') { await p.keyboard.press('Enter'); await p.waitForTimeout(500); }
    if (k === 'garage') { await p.evaluate(() => { App.save.nuts = 900; document.getElementById('b-gar').click(); }); await p.waitForTimeout(600); await p.keyboard.press('ArrowRight'); await p.keyboard.press('ArrowRight'); await p.waitForTimeout(700); }
    if (k === 'lv') { await p.evaluate(([a, x, ez]) => { App.save.easy = ez; App.start(+a); }, [a, x, !!process.env.EASY]); await p.waitForTimeout(1500); await p.evaluate(x => { const w = App.world; w.t = 3; const h = w.gh(+x); w.p.x = +x; if (h !== null) w.p.y = h; else w.p.y = 3; w.p.vy = 0; w.ev.length = 0; }, x); await p.waitForTimeout(700); if (n) for (const c of n.split('+')) { if (/^\d+$/.test(c)) await p.waitForTimeout(+c); else if (c[0] === '-') await p.keyboard.up(c.slice(1)); else await p.keyboard.down(c); } }
    if (k === 'js') { await p.evaluate(a); await p.waitForTimeout(+x || 500); }
    if (k === 'key') { await p.keyboard.press(a); await p.waitForTimeout(+x || 500); }
    if (k !== 'js' && k !== 'key' || n) await p.screenshot({ path: `${out}/${(n && k !== 'lv' ? n : s).replace(/[^\w.-]+/g, '_').slice(0, 40)}.png` });
  }
  console.log(JSON.stringify(await p.evaluate(() => App.perf()))); await b.close(); srv.close();
})().catch(e => { console.log(e); process.exit(1); });
