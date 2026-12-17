// Lists what happens in a recording, to pick segments. Usage: node scan.mjs <recording.json> [window ticks]
import fs from 'node:fs';
import { clone, loadLogic } from './common.mjs';

const [file, winArg = '50'] = process.argv.slice(2);
if (!file) { console.error('usage: node scan.mjs <recording.json> [window ticks]'); process.exit(1); }
const W = +winArg;
const { tick, isBoss } = loadLogic();
const rec = JSON.parse(fs.readFileSync(file, 'utf8'));

rec.games.forEach((G, n) => {
  const g = clone(G.start);
  const events = [], rows = [];
  let lives = g.lives, level = g.level, boss = false;
  G.inputs.forEach(([h, e], i) => {
    tick(g, h, e);
    const t = i + 1, died = g.lives < lives;
    if (died) events.push(`${t} died`);
    lives = g.lives;
    const b = g.obj.some(o => isBoss(o.cls) && !o.dead && o.x < 84);
    if (b !== boss) events.push(`${t} boss ${b ? 'on screen' : 'gone'}`);
    boss = b;
    if (g.level !== level) { events.push(`${t} level ${g.level + 1}`); level = g.level; }
    rows.push({ t, level: g.level, died, boss: b, play: g.mode === 'play',
      kills: g.obj.filter(o => o.dead === 1).length, live: g.obj.filter(o => !o.dead && o.cls !== 4).length });
  });
  console.log(`game ${n}: starts on level ${G.start.level + 1}, ${G.inputs.length} ticks (${(G.inputs.length / 10).toFixed(0)} s), ends ${g.mode} on level ${g.level + 1}, score ${g.score}`);
  for (const ev of events) console.log(`  ${ev}`);

  // busiest stretch of each level outside boss fights: kills count most, then enemies on screen, and a death costs
  for (const L of [...new Set(rows.map(r => r.level))]) {
    const rs = rows.filter(r => r.level === L && r.play && !r.boss);
    let best = null;
    for (let i = 0; i + W <= rs.length; i += 5) {
      const w = rs.slice(i, i + W);
      if (w.at(-1).t - w[0].t !== W - 1) continue;
      const score = w.reduce((a, r) => a + r.kills * 3 + r.live * 0.3, 0) - (w.some(r => r.died) ? 30 : 0);
      if (!best || score > best.score) best = { a: w[0].t, b: w.at(-1).t, score };
    }
    if (best) console.log(`  busiest ${W} ticks of level ${L + 1}: [${n}, ${best.a}, ${best.b}]`);
  }
});
