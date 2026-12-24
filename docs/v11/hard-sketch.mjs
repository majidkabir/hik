import { loadCore } from '/home/claude/hik-game/tools/core.mjs';
const c = await loadCore();
const WHO = { newcomer: { reaction: 0.32, shaky: 0.09, lapse: 0.12, lapseBy: 0.28, brave: true }, ordinary: { reaction: 0.25, shaky: 0.065, lapse: 0.06, lapseBy: 0.28, brave: true }, practised: c.PRACTISED };
console.log('room for error, s (release window with a hold of .5 / .7 / .9), at 3.3 / 4 / 4.6 m/s; time to decide');
for (const id of ['kerb','cone','bin','jogger','crossout','barrier','ducks','undrawn']) { const s = c.SIZE[id]; console.log(id.padEnd(9), [[60,3.3],[180,4],[450,4.6]].map(([x,v]) => [.5,.7,.9].map(h => c.releaseWindow(id,s,h,v).toFixed(2)).join('/') + ' d' + c.timeToDecide(id,s,x,v).toFixed(2)).join('   ')); }
for (const [name, who] of Object.entries(WHO)) {
  const met = {}, fell = {}, dist = [], phr = {}, phm = {};
  for (const seed of [4242, 77, 1999, 31]) {
    const save = { ...c.createProgress(), firstDone: true, walks: 4, lids: 3 }, g = c.createGame({ seed, save }), bot = c.createBot(g, who, seed + 1); g.press(); g.release();
    for (let i = 0; i < 250; i++) {
      const { run } = g, seen = new Set();
      while (!run.fallen && run.t < 240) { bot.play(); g.step(); for (const q of run.live) if (!seen.has(q.key) && !q.gift && q.x < run.body.x + 1) { seen.add(q.key); const k = q.id; met[k] = (met[k] ?? 0) + 1; const p = q.phrase ?? 'alone'; phm[p] = (phm[p] ?? 0) + 1; } }
      g.drainEvents(); if (run.fallen) { fell[run.fallen.by] = (fell[run.fallen.by] ?? 0) + 1; const q = run.live.filter(q => q.id === run.fallen.by).sort((a, b) => Math.abs(a.x - run.body.x) - Math.abs(b.x - run.body.x))[0]; const p = q?.phrase ?? 'alone'; phr[p] = (phr[p] ?? 0) + 1; } else run.fallen = { kind: 'trip', by: 'bin', t: 9, vy: 0 };
      dist.push(run.body.x); while (!g.over) g.step(); g.restart(); g.drainEvents();
    }
  }
  dist.sort((a, b) => a - b); const D = p => dist[Math.floor(dist.length * p)].toFixed(0);
  console.log(`\n${name}: distance p25 ${D(.25)} middle ${D(.5)} p75 ${D(.75)} p95 ${D(.95)}`);
  console.log(' falls per 100 met:', Object.entries(met).filter(([, n]) => n > 25).map(([k, n]) => [k, 100 * (fell[k] ?? 0) / n, n]).sort((a, b) => b[1] - a[1]).map(([k, r, n]) => `${k} ${r.toFixed(1)} (${n})`).join(', '));
  console.log(' phrases:', Object.entries(phm).filter(([, n]) => n > 25).map(([k, n]) => [k, 100 * (phr[k] ?? 0) / n]).sort((a, b) => b[1] - a[1]).slice(0, 9).map(([k, r]) => `${k} ${r.toFixed(1)}`).join(', '));
}
