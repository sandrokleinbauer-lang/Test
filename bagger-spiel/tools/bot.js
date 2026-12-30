// Prueft, dass jedes Level schaffbar ist: Leicht-Modus ohne jede Eingabe, Normal-Modus mit einfachem Bot.
const fs = require('fs'), path = require('path'), J = path.join(__dirname, '../src/js/');
['levels.js', 'world.js'].forEach(f => (0, eval)(fs.readFileSync(J + f, 'utf8')));
const only = process.argv[2]; let bad = 0;
Levels.forEach((l, n) => {
  if (only && +only !== n) return; const L = l.make(), S = L.items.filter(o => o.t === 'S' || (o.t === 'P' && o.a[0] === 'S')).length, out = [];
  for (const mode of ['easy0', 'normal']) {
    const w = new World(L, { easy: mode === 'easy0' }); let t = 0, hurt = 0, falls = 0, wait = 0, died = 0, where = [];
    while (!w.done && t < 400) {
      const p = w.p, I = {}; 
      if (mode === 'normal' && w.state === 'play') {
        I.r = true; I.hold = true; const gx = d => w.gh(p.x + d);
        const pit = [.7, 1.1].some(d => gx(d) === null), wall = L.walls.some(q => q.dir > 0 && q.x > p.x && q.x - p.x < 1.6 && q.top > p.y + .3), blk = w.solids.some(s => s.x0 > p.x && s.x0 - p.x < 1.7 && s.hp > 100 && s.y1 > p.y + .2 && s.y0 < p.y + 1);
        if (w.reach(1.7) && p.gr) { I.dig = true; I.r = false; }
        const foe = w.foes.find(f => f.on && !f.fly && f.x > p.x - .5 && f.x - p.x < 2.6 && Math.abs(f.y - p.y) < 1.8 && (f.k !== 'mole' || true) && !(f.k === 'roll' && !f.child));
        if (foe && p.gr) { if (foe.k === 'mole' && foe.up < .4 && foe.x - p.x < 2.2 && foe.x - p.x > 1) { I.r = false; } else I.dig = true; }
        // Plattformen: nach naechstem Landeplatz schauen
        const tgt = w.plats.filter(q => q.x > p.x + .3 && q.x0 - p.x < 5.2 && q.y - p.y < 3.6 && q.y - p.y > -3).sort((a, b) => a.x - b.x)[0];
        if ((p.on || p.gr) && (pit || (p.on && p.x > p.on.x1 - .7))) {
          let end = null; for (let d = 1; d < 7; d += .25) if (gx(d) !== null) { end = d; break; }
          if (end !== null && end < 5.6) I.jump = true; else if (tgt && tgt.x0 - p.x < (tgt.k === 'mv' ? 3.4 : 4.6)) I.jump = true; else { I.r = false; if (p.on ? p.x > p.on.x1 - .5 : gx(.75) === null) I.l = true; }
        }
        if ((wall || blk) && p.gr) I.jump = true;
        if (!p.gr) {
          const below = gx(0) !== null || w.plats.some(q => q.x0 < p.x && q.x1 > p.x && q.y < p.y + .3);
          if (p.vy < -2 && p.jn < 2) { const need = !below && !(gx(.9) !== null && gx(.9) < p.y + .3); if (need || wall || blk || w.blocked) I.jump = true; }
          if (gx(0) === null) { const land = tgt && gx(Math.min(3, 2)) === null ? tgt : null; const cur = w.plats.find(q => Math.abs(q.x - p.x) < 1.4 && q.y < p.y); if (cur && p.vy < 0 && gx(1.6) === null) { I.r = p.x < cur.x - .3; I.l = p.x > cur.x + .5; } }
        }
      }
      w.step(1 / 60, I); t += 1 / 60;
      w.ev.forEach(e => { if (e.t === 'hurt') { hurt++; where.push('h' + e.x.toFixed(0)); } if (e.t === 'balloon') { falls++; where.push('f' + e.x.toFixed(0)); } if (e.t === 'die') { died++; where.push('D' + e.x.toFixed(0)); } }); w.ev.length = 0;
      if (w.p.y !== w.p.y) throw 'NaN';
    }
    out.push(`${mode}: ${w.done ? 'OK' : 'HAENGT bei x=' + w.p.x.toFixed(1)} ${t.toFixed(0)}s  Treffer ${hurt} Gruben ${falls} Tode ${died} Muttern ${w.got.nuts}/${w.got.total} Sterne ${w.got.stars}/${w.nStars} ${mode === 'normal' ? where.slice(0, 14).join(' ') : ''}`); if (!w.done) bad++;
  }
  if (S !== 3) { out.push('!! Sterne=' + S); bad++; }
  console.log(`${n} ${L.name} (${L.len})\n   ` + out.join('\n   '));
});
process.exit(bad ? 1 : 0);
