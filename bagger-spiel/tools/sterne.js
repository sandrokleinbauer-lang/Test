// Prueft per Zufallsspiel, dass jeder Stern erreichbar ist (Normal- und Leicht-Modus).
const fs = require('fs'), path = require('path'), J = path.join(__dirname, '../src/js/'); ['levels.js', 'world.js'].forEach(f => (0, eval)(fs.readFileSync(J + f, 'utf8')));
let seed = 7; const R = () => (seed = (seed * 16807) % 2147483647) / 2147483647; const end = Date.now() + 50000; let miss = [];
for (const easy of [false, true]) Levels.forEach((l, n) => {
  const L = l.make(); L.items.filter(o => o.t === 'S' || (o.t === 'P' && o.a[0] === 'S')).forEach((o, si) => {
    let ok = 0, tries = 0; while (!ok && tries < 1500 && Date.now() < end) {
      tries++; const w = new World(L, { easy }), id = [...w.stars.map(s => s.id), ...w.piles.filter(q => q.id >= 0).map(q => q.id)], all = [...w.stars, ...w.piles.filter(q => q.id >= 0)], me = all.find(s => Math.abs(s.x - o.x) < .01 && Math.abs(s.y - o.y) < .01).id;
      let x = o.x - 5 - R() * 9; while (w.gh(x) === null || x < 3) x += x < 3 ? 3 : -.5; w.p.x = x; w.p.y = w.gh(x); w.t = R() * 5; let d = 0, dir = 1, jt = R() * .8;
      for (let i = 0; i < 420 && w.state !== 'goal'; i++) { const I = { hold: true, full: true }; if (d-- <= 0) { d = 8 + R() * 50; dir = R() < .78 ? 1 : R() < .5 ? 0 : -1; } if (dir > 0) I.r = true; if (dir < 0) I.l = true; jt -= 1 / 60; if (jt < 0) { I.jump = true; jt = .1 + R() * 1.1; } if (R() < .03 || (w.p.gr && w.reach(1.7))) { I.dig = true; if (R() < .9 && w.reach(1.7)) { I.r = I.jump = false; } } w.p.inv = 1; w.p.hearts = 3; w.step(1 / 60, I); w.ev.length = 0; if (w.starGot[me]) { ok = 1; break; } if (w.p.x > o.x + 9) break; }
    }
    if (!ok) miss.push(`${easy ? 'leicht' : 'normal'} Level ${n} ${L.name}: Stern ${si} bei x=${o.x} y=${o.y} (${tries} Versuche)`); else if (tries > 300) console.log('schwer:', easy ? 'leicht' : 'normal', n, si, tries);
  });
});
console.log(miss.length ? 'NICHT ERREICHT:\n' + miss.join('\n') : 'Alle Sterne in beiden Modi erreichbar'); process.exit(miss.length ? 1 : 0);
