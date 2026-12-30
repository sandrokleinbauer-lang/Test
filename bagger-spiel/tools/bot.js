// Prueft, dass jedes Level schaffbar ist: Leicht ohne jede Eingabe, Normal mit einfachem Bot. Aufruf: bot.js [Level] [0|1 Startform]
const fs = require('fs'), path = require('path'), J = path.join(__dirname, '../src/js/');
['levels.js', 'world.js'].forEach(f => (0, eval)(fs.readFileSync(J + f, 'utf8')));
const only = process.argv[2], forms = process.argv[3] ? [+process.argv[3]] : [0, 1]; let bad = 0;
function bot(w, L) {
  const p = w.p, I = {}; if (w.state !== 'play') return I;
  I.r = true; I.hold = true; const gx = d => w.gh(p.x + d), b = w.boss, foot = !p.form;
  if (b && w.lock && b.st !== 'dead') {
    I.r = I.l = false; const d = b.x - p.x, a = Math.abs(d), s = d < 0 ? 'l' : 'r', o = d < 0 ? 'r' : 'l', mid = (b.x0 + b.x1) / 2;
    const pick = w.pick.find(q => Math.abs(q.x - p.x) < 9 && q.y < p.y + 4), wave = w.esh.find(e => e.k === 'wave' && Math.abs(e.x - p.x) < 1.9 && (e.x - p.x) * e.vx < 0), rock = w.esh.find(e => e.k !== 'wave' && !e.own && Math.abs(e.x + e.vx * .3 - p.x) < 1.3 && e.y - p.y < 5);
    if (b.vul) { if (a > b.hw + 1.1) I[s] = true; else if (p.gr && b.inv <= .1) { p.face = d < 0 ? -1 : 1; I.dig = true; } }
    else if (w.rig && Math.abs(w.rig.x - p.x) < 9) I[w.rig.x < p.x ? 'l' : 'r'] = true; else if (pick) I[pick.x < p.x ? 'l' : 'r'] = true;
    else if (a < 5) I[(p.x < b.x0 + 3 ? 'r' : p.x > b.x1 - 3 ? 'l' : o)] = true;
    if (b.k === 'walze' && b.st === 'go' && d * b.dir < 0 && a < 5 && p.gr) I.jump = true; if (b.k === 'walze' && b.st === 'go' && !p.gr) { I.l = I.r = false; I[b.dir > 0 ? 'l' : 'r'] = true; if (p.vy < 3 && p.jn < 2 && a < 3) I.jump = true; }
    if (b.k === 'rost' && b.st === 'drive' && a < 4.4 && p.gr) { I.jump = true; } if (b.k === 'rost' && b.st === 'drive' && !p.gr) { I.l = I.r = false; I[s] = true; if (p.vy < 2 && p.jn < 2) I.jump = true; }
    if (wave && p.gr) I.jump = true; if (rock && !b.vul) { I.l = I.r = false; I[rock.x + rock.vx * .3 < p.x ? 'r' : 'l'] = true; if (Math.abs(rock.x - p.x) < 2.2 && Math.abs(rock.y - p.y) < 2.4) { p.face = rock.x < p.x ? -1 : 1; I.dig = true; } }
    return I;
  }
  if (w.rig && Math.abs(w.rig.x - p.x) < 12) { if (w.rig.x < p.x - 1) { I.r = false; I.l = true; } }
  const pit = [.7, 1.1].some(d => gx(d) === null), wall = L.walls.some(q => q.dir > 0 && q.x > p.x && q.x - p.x < 1.6 && q.top > p.y + .3), blk = w.solids.some(s => s.x0 > p.x && s.x0 - p.x < 1.7 && s.hp > 100 && s.y1 > p.y + .2 && s.y0 < p.y + 1);
  if (w.reach(1.7) && p.gr) { I.dig = true; I.r = false; }
  const foe = w.foes.find(f => f.on && !f.fly && !f.slide && f.x > p.x - .5 && f.x - p.x < (f.k === 'bill' ? 3.4 : 2.6) && Math.abs(f.y - p.y) < 1.8 && !(f.k === 'roll' && !f.child));
  if (foe && p.gr) { if (foe.k === 'mole' && foe.up < .4 && foe.x - p.x < 2.2 && foe.x - p.x > 1) I.r = false; else if (foe.k === 'roll') I.jump = true; else I.dig = true; }
  const tgt = w.plats.filter(q => q.x > p.x + .3 && q.x0 - p.x < 5.2 && q.y - p.y < 3.6 && q.y - p.y > -3).sort((a, b) => a.x - b.x)[0];
  if ((p.on || p.gr) && (pit || (p.on && p.x > p.on.x1 - .7))) {
    let end = null; for (let d = 1; d < 7; d += .25) if (gx(d) !== null) { end = d; break; }
    if (end !== null && end < 5.6) I.jump = true; else if (tgt && tgt.x0 - p.x < (tgt.k === 'mv' ? 3.4 : 4.6)) I.jump = true; else { I.r = false; if (p.on ? p.x > p.on.x1 - .5 : gx(.75) === null) I.l = true; }
  }
  if ((wall || blk) && p.gr) I.jump = true;
  if (p.gr && w.solids.some(s => s.k === 'Q' && s.n > 0 && !'nN'.includes(s.c) && Math.abs(s.x - p.x - .5) < .2 && s.y0 > p.y + 2 && s.y0 < p.y + 5)) I.jump = true;
  if (!p.gr) {
    const below = gx(0) !== null || w.plats.some(q => q.x0 < p.x && q.x1 > p.x && q.y < p.y + .3);
    if (p.vy < -2 && p.jn < 2) { const need = !below && !(gx(.9) !== null && gx(.9) < p.y + .3); if (need || wall || blk || w.blocked) I.jump = true; }
    if (gx(0) === null) { const cur = w.plats.find(q => Math.abs(q.x - p.x) < 1.4 && q.y < p.y); if (cur && p.vy < 0 && gx(1.6) === null) { I.r = p.x < cur.x - .3; I.l = p.x > cur.x + .5; } }
    if (p.mut.jet && gx(.5) !== null && gx(0) !== null) I.hold = false;
  }
  return I;
}
module.exports = bot;
if (require.main === module) {
  Levels.forEach((l, n) => {
    if (only && +only !== n) return; const L = l.make(), out = [];
    for (const form of forms) for (const mode of ['leicht', 'normal']) {
      if (form && n % 3 === 0) continue;
      const w = new World(L, { easy: mode === 'leicht', form, mut: form ? { gun: n % 3 === 1, arm: n % 3 === 2 } : null }); let t = 0, c = {}, wo = [], bt = 0, mf = 0;
      while (!w.done && t < 420) {
        w.step(1 / 60, mode === 'normal' ? bot(w, L) : {}); t += 1 / 60; if (w.lock) bt += 1 / 60; if (w.p.form) mf += 1 / 60;
        w.ev.forEach(e => { c[e.t] = (c[e.t] || 0) + 1; if (['hurt', 'balloon', 'die', 'demut', 'bye'].includes(e.t)) wo.push(e.t[0] + e.x.toFixed(0)); }); w.ev.length = 0; if (w.p.y !== w.p.y || w.p.x !== w.p.x) throw 'NaN ' + n + mode;
      }
      if (!w.done) bad++; const z = k => c[k] || 0;
      out.push(`${mode}${form ? ' Bagger' : ' zu Fuss'}: ${w.done ? 'OK' : 'HAENGT x=' + w.p.x.toFixed(1) + ' ' + w.state + (w.boss ? ' boss ' + w.boss.st + ' ' + w.boss.hp : '')} ${t.toFixed(0)}s (Bagger ${(mf / t * 100).toFixed(0)}%${w.boss ? ', Boss ' + bt.toFixed(0) + 's' : ''}) Treffer ${z('hurt')} abgeworfen ${z('bye')} Gruben ${z('balloon')} Tode ${z('die')} Mutationen ${z('mutate')}/${z('mega')} Seil ${z('zip')} Kanone ${z('launch')} Rohr ${z('pipe')} Kombo ${z('combo')} Sterne ${w.got.stars}/${w.nStars} ${mode === 'normal' ? wo.slice(0, 12).join(' ') : ''}`);
    }
    const S = L.items.filter(o => o.t === 'S' || ((o.t === 'P' || o.t === 'Q') && o.a[0] === 'S')).length; if (S !== 3) { out.push('!! Sterne=' + S); bad++; }
    console.log(`${n} ${L.name} (${L.main})\n   ` + out.join('\n   '));
  });
  process.exit(bad ? 1 : 0);
}
