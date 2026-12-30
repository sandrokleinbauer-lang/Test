// Prueft per Zufallsspiel, dass jeder Stern erreichbar ist: Leicht/Normal, zu Fuss/Bagger. Aufruf: sterne.js [Level ...]
const fs = require('fs'), path = require('path'), J = path.join(__dirname, '../src/js/'); ['levels.js', 'world.js'].forEach(f => (0, eval)(fs.readFileSync(J + f, 'utf8')));
let seed = 7; const R = () => (seed = (seed * 16807) % 2147483647) / 2147483647, end = Date.now() + 50000, only = process.argv.slice(2).map(Number); let miss = [], n1 = 0;
Levels.forEach((l, n) => {
  if (only.length && !only.includes(n)) return; const L = l.make(), pk = (L.items.find(o => o.t === 'pk') || {}).x, isS = o => o.t === 'S' || ((o.t === 'P' || o.t === 'Q') && o.a[0] === 'S'); let id = 0;
  L.items.filter(isS).forEach((o, me) => {
    for (const easy of [false, true]) for (const form of [0, 1]) {
      if (form && n % 3 === 0 && o.x < pk) continue; let ok = 0, tries = 0; n1++;
      while (!ok && tries < 1800 && Date.now() < end) {
        tries++; const w = new World(L, { easy, form }); let x = o.x - 5 - R() * 9, lo = o.x > L.main ? L.bonus[0] + 1 : 3; while (x < lo || w.gh(x) === null) x += x < lo ? 3 : -.5;
        w.p.x = x; w.p.y = w.gh(x); w.t = R() * 5; let d = 0, dir = 1, jt = R() * .8; if (!form) w.solids = w.solids.filter(s => s.k !== 'pk');
        for (let i = 0; i < 420 && w.state !== 'goal'; i++) { const I = { hold: true, full: true }; if (d-- <= 0) { d = 8 + R() * 50; dir = R() < .78 ? 1 : R() < .5 ? 0 : -1; } if (dir > 0) I.r = true; if (dir < 0) I.l = true; jt -= 1 / 60; if (jt < 0) { I.jump = true; jt = .1 + R() * 1.1; } if (R() < .03 || (w.p.gr && w.reach(1.7))) { I.dig = true; if (R() < .9 && w.reach(1.7)) I.r = I.jump = false; } w.p.inv = 1; w.p.hearts = 3; w.step(1 / 60, I); w.ev.length = 0; if (w.starGot[me]) { ok = 1; break; } if (w.p.x > o.x + 9 || (w.p.x < L.main) !== (o.x < L.main)) break; }
      }
      const nm = `${easy ? 'leicht' : 'normal'} ${form ? 'Bagger' : 'zu Fuss'} Level ${n} Stern ${me} x=${o.x} (${tries} Versuche)`; if (!ok) miss.push(nm); else if (tries > 400) console.log('schwer:', nm);
    }
  });
});
console.log(miss.length ? 'NICHT ERREICHT:\n' + miss.join('\n') : `alle ${n1} Stern-Pruefungen erreicht`); process.exit(miss.length ? 1 : 0);
