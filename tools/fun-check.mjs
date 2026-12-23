// Is it still fun after a hundred goes? Prints the table of docs/FUN.md section 2 and fails outside its limits.
//   node tools/fun-check.mjs [goes in a row]   (a minute or two)
// Three players, each with one save, one go after the other. They cannot laugh. They can tell how full, how varied and how fair the street is.
import { loadCore } from './core.mjs';

const c = await loadCore(), N = +process.argv[2] || 100, LONGEST = 240, SEEDS = [4242, 77, 1999];
const WHO = { clumsy: c.CLUMSY, practised: c.PRACTISED, 'shows off': { ...c.PRACTISED, showy: 0.9 } };

/** `n` goes with one save, for somebody who already knows the way. */
function measure(who, n, seed) {
  const save = { ...c.createProgress(), firstDone: true, walks: c.LATER.goes, lids: c.ROW.lids };
  const g = c.createGame({ seed, save }), bot = c.createBot(g, who, seed + 1), runs = [], last = new Map();
  g.press(); g.release();
  for (let i = 0; i < n; i++) {
    const { run } = g, r = { t: 0, x: 0, by: '', touches: [], things: 0, lids: 0, near: 0, big: 0, hats: 0, doors: 0, chain: 0, early: new Set(), fresh: [], fallen: undefined }, met = new Set(), here = new Set();
    let held = false;
    const saw = id => {
      if (run.t < 25) r.early.add(id);
      if (here.has(id)) return; here.add(id);
      if (i - (last.get(id) ?? -99) > 10) r.fresh.push(run.t);
      last.set(id, i);
    };
    saw(`place ${run.place}`);
    while (!run.fallen && run.t < LONGEST) {
      bot.play();
      if (run.body.holding && !held) r.touches.push(run.t);
      held = run.body.holding;
      g.step();
      const { left, width } = c.camera(run);
      for (const q of run.live) if (q.x < left + width && !met.has(q.key)) { met.add(q.key); if (!q.gift) r.things++; saw(q.row ? 'row' : q.id + (q.asleep ? ' in bed' : '')); }
      for (const e of g.drainEvents()) {
        if (e.type === 'trick' && e.on) saw(e.id);
        if (e.type === 'place') saw(`place ${e.place}`);
        if (e.type === 'gag' && e.phase === 'turn') { saw(e.id); r.doors++; }
        if (e.type === 'pickup') saw(e.id);
        if (e.type === 'near') r.near++;
        if (e.type === 'bounce') { r.lids++; r.chain = Math.max(r.chain, e.n); }
        if (e.type === 'hic' && e.big && e.how === 'let') r.big++;
        if (e.type === 'hatOn') r.hats++;
      }
    }
    Object.assign(r, { t: run.t, x: run.body.x, by: run.fallen?.by ?? 'still walking', row: run.fallen && run.live.some(q => q.row && Math.abs(q.x - run.body.x) < 3) });
    runs.push(r);
    if (!run.fallen) { run.fallen = { kind: 'trip', by: 'bin', t: 9, vy: 0 }; } // enough; the next one
    while (!g.over) g.step();
    g.restart(); g.drainEvents();
  }
  return runs;
}
const sum = (list, f) => list.reduce((a, r) => a + f(r), 0), middle = list => [...list].sort((a, b) => a - b)[list.length >> 1];

function table(all) { // several evenings
  const runs = all.flat(), T = sum(runs, r => r.t), per = (f, s) => sum(runs, f) / T * s, share = f => 100 * runs.filter(f).length / runs.length;
  const gaps = runs.flatMap(r => [...r.touches, r.t].map((t, i, a) => t - (a[i - 1] ?? 0)));
  const late = all.flatMap(a => a.slice(25)), alike = all.flatMap(a => a.slice(1).map((r, i) => { const was = a[i].early, both = new Set([...was, ...r.early]); return [...was].filter(q => r.early.has(q)).length / both.size; }));
  return {
    'touches in 10 s': per(r => r.touches.length, 10), 'things in 10 s': per(r => r.things, 10),
    'waits of over 4 s, % of the time': 100 * sum(gaps.filter(g => g > 4), g => g) / T,
    'skill to see, a minute': per(r => r.lids + r.near + r.big + r.hats, 60), 'lids a minute': per(r => r.lids, 60), 'big ones a minute': per(r => r.big, 60), 'most lids without the pavement': Math.max(...runs.map(r => r.chain)),
    'new in a go (not in the last ten)': sum(late, r => r.fresh.length) / late.length, 'goes with nothing new, %': 100 * late.filter(r => !r.fresh.length).length / late.length,
    'first 25 s as last time, %': 100 * sum(alike, a => a) / alike.length,
    'falls over a kerb, %': share(r => r.by === 'kerb'), 'falls at a row, %': share(r => r.row), 'goes without a door, %': share(r => !r.doors), 'doors a minute': per(r => r.doors, 60),
    'middle go, s': middle(runs.map(r => r.t)), 'over within 10 s, %': share(r => r.t < 10),
    by: runs.reduce((o, r) => ({ ...o, [r.by]: (o[r.by] ?? 0) + 1 }), {}),
  };
}
/** Things in 10 s, in each quarter of the way between two doors. */
function quarters() {
  const things = [0, 0, 0, 0], time = [0, 0, 0, 0];
  for (let i = 1; i <= 80; i++) {
    const s = c.createStreet(i * 17, { later: true, rows: true });
    for (const x of [50, 150, 250, 400]) {
      const st = s.at(x), pace = new c.Pace(st.start, s.speed), all = pace.timeAt(st.door - c.HOUSE.gate);
      for (const t of st.things) if (!t.gift) things[Math.min(3, Math.floor(4 * pace.timeAt(t.x) / all))]++;
      for (let k = 0; k < 4; k++) time[k] += all / 4;
    }
  }
  return things.map((n, i) => 10 * n / time[i]);
}

const problems = [], seen = Object.fromEntries(Object.entries(WHO).map(([name, who]) => [name, table(SEEDS.map(s => measure(who, Math.ceil(N / SEEDS.length), s)))]));
const must = (ok, what) => { if (!ok) problems.push(what); };
const f = v => (typeof v === 'number' ? v.toFixed(v < 10 ? 1 : 0) : v);
const TARGET = {
  'touches in 10 s': '4.2 / 4.5   ! 3.9 or more', 'things in 10 s': '4.3', 'waits of over 4 s, % of the time': '25 or less',
  'skill to see, a minute': '2 / 6 for who tries, 2.5 times as much', 'first 25 s as last time, %': '25   ! 30 or less', 'falls over a kerb, %': '0   !', 'falls at a row, %': 'no more than twice its share',
  'goes without a door, %': '8 or less', 'doors a minute': '2.2 to 2.6', 'middle go, s': '50 to 80 (clumsy)', 'over within 10 s, %': '6 or less',
  'new in a go (not in the last ten)': '2 (wave 2)', 'goes with nothing new, %': '2 or less (wave 2)',
};
console.log(`${''.padEnd(36)}${Object.keys(WHO).map(n => n.padStart(11)).join('')}   target`);
for (const row of Object.keys(seen.clumsy)) if (row !== 'by') console.log(`${row.padEnd(36)}${Object.keys(WHO).map(n => f(seen[n][row]).padStart(11)).join('')}   ${TARGET[row] ?? ''}`);
const q = quarters();
console.log(`${'things in 10 s, from door to door'.padEnd(36)}${q.map(n => n.toFixed(1)).join(', ')}   target 2.5, 4, 5, 6.5   ! rising`);
for (const [name, t] of Object.entries(seen)) console.log(`${name} fell over:`, Object.entries(t.by).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k} ${v}`).join(', '));

for (const name of ['clumsy', 'practised']) {
  const t = seen[name];
  must(t['touches in 10 s'] >= 3.9, `${name}: ${f(t['touches in 10 s'])} touches in 10 s`);
  must(t['first 25 s as last time, %'] <= 30, `${name}: ${f(t['first 25 s as last time, %'])} % of the first 25 s is the same as last time`);
  must(t['falls over a kerb, %'] === 0, `${name}: falls over a kerb`);
}
must(seen['shows off']['skill to see, a minute'] > 1.5 * seen.clumsy['skill to see, a minute'], 'somebody good who shows off looks no different');
must(q.every((n, i) => !i || n > q[i - 1]), 'the street does not fill up towards the door');
console.log(problems.length ? `\n${problems.map(p => `PROBLEM  ${p}`).join('\n')}` : '\nWithin the limits. The rows marked wave 2 are for later.');
process.exitCode = problems.length ? 1 : 0;
