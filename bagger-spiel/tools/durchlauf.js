// Spielt Level im echten Browser komplett durch (inkl. Grafik, Menues) und meldet Fehler. node durchlauf.js 0 1 2 ...
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path'); const W = path.join(__dirname, '../dist/web'), MT = { html: 'text/html', js: 'text/javascript', css: 'text/css', webp: 'image/webp', wav: 'audio/wav', mp3: 'audio/mpeg', woff2: 'font/woff2' };
(async () => {
  const srv = http.createServer((q, r) => { const f = path.join(W, q.url === '/' ? 'index.html' : q.url.split('?')[0]); if (!fs.existsSync(f)) { console.log('FEHLT', q.url); r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': MT[f.split('.').pop()] }); fs.createReadStream(f).pipe(r); }).listen(0);
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), p = await b.newPage({ viewport: { width: 320, height: 180 } }); let err = 0; p.on('pageerror', e => { err++; console.log('FEHLER', e.message, (e.stack || '').split('\n')[1]); });
  await p.goto(`http://localhost:${srv.address().port}/#test`); await p.waitForFunction(() => window.App && App.scr === 'title', null, { timeout: 30000 });
  for (const n of process.argv.slice(2)) {
    await p.evaluate(n => App.start(+n), n); await p.waitForFunction(n => App.scr === 'play' && App.world.L.name === Levels[n].name, n); await p.waitForTimeout(500);
    const r = await p.evaluate(async () => { const t0 = performance.now(); let f = 0, mq = 0, mc = 0; while (!App.world.done && f < 9000) { for (let i = 0; i < 20; i++) { App.tick(1 / 15); f++; const q = App.perf(); mq = Math.max(mq, q.quads); mc = Math.max(mc, q.calls); } await new Promise(r => setTimeout(r)); } return { f, ms: ((performance.now() - t0) / f).toFixed(1), mq, mc, done: App.world.done, nuts: App.world.got.nuts, stars: App.world.got.stars }; });
    await p.waitForFunction(() => App.scr === 'result', null, { timeout: 5000 }).catch(() => { err++; console.log('kein Ergebnisbild'); }); console.log(n, JSON.stringify(r));
  }
  await b.close(); srv.close(); process.exit(err ? 1 : 0);
})();
