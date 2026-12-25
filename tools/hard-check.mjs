// Is it hard in the right way? Prints docs/STORY.md section 17 for three players with human thumbs, and fails outside its limits.
//   node tools/hard-check.mjs [part of the usual number of walks]   (under two minutes; 3 is better for a decision, and takes three times as long)
// A clear mistake ends the walk. A near one is a gag. This counts both: falls for every 100 of a thing that he met, and how often a gag took him past it.
import { isMainThread, parentPort, Worker, workerData } from 'node:worker_threads';
import { loadCore } from './core.mjs';

const c = await loadCore(), MUCH = +(isMainThread ? process.argv[2] : workerData) || 1, LONGEST = { newcomer: 400, ordinary: 400, practised: 240 }, SEEDS = [4242, 77, 1999, 31, 508, 6001];
/** `walks`: enough for a number that stays the same from one set of seeds to the next. `was`: version 1.0, measured in the same way with three times as many. */
const WHO = {
  newcomer: { who: { reaction: 0.32, shaky: 0.09, lapse: 0.12, lapseBy: 0.28, brave: true }, walks: 480 },
  ordinary: { who: { reaction: 0.25, shaky: 0.065, lapse: 0.06, lapseBy: 0.28, brave: true }, walks: 240 },
  practised: { who: c.PRACTISED, walks: 36 },
};
const FEW = 40; // met less often than this says nothing

/** One save, one go after the other. */
function evening(name, seed) {
  const { who, walks } = WHO[name];
  const r = { met: {}, fell: {}, dist: [], said: {}, phrases: {}, saves: {}, perWalk: [], lids: 0 }, count = (o, k) => { o[k] = (o[k] ?? 0) + 1; };
  const save = { ...c.createProgress(), firstDone: true, walks: c.EVENING.from, lids: c.ROW.lids }, g = c.createGame({ seed, save }), bot = c.createBot(g, who, seed + 1);
  g.press(); g.release();
  for (let i = 0; i < Math.ceil(walks * MUCH / SEEDS.length); i++) {
    const { run } = g, seen = new Set(); let gags = 0;
    while (!run.fallen && run.t < LONGEST[name]) {
      bot.play(); g.step();
      for (const q of run.live) if (!q.gift && !seen.has(q.key) && q.x < run.body.x + 1) { seen.add(q.key); count(r.met, q.id); count(r.said, q.phrase ?? 'alone'); }
      for (const e of g.drainEvents()) if (e.type === 'nearly') { count(r.saves, e.id); gags++; } else if (e.type === 'bounce' && !run.live.some(q => q.row && q.squash === c.STEP)) r.lids++;
    }
    if (run.fallen) {
      const { by } = run.fallen;
      count(r.fell, by); count(r.phrases, run.live.filter(q => q.id === by).sort((a, b) => Math.abs(a.x - run.body.x) - Math.abs(b.x - run.body.x))[0]?.phrase ?? 'alone');
    } else run.fallen = { kind: 'trip', by: 'bin', t: 9, vy: 0 }; // enough; the next one
    r.dist.push(run.body.x); r.perWalk.push(gags);
    while (!g.over) g.step();
    g.restart(); g.drainEvents();
  }
  return r;
}
if (!isMainThread) {
  parentPort.on('message', ({ name, seed }) => parentPort.postMessage({ name, r: evening(name, seed) }));
  await new Promise(() => {}); // until it is told to stop
}
/** Two at a time, because one alone takes twice as long. */
const all = Object.fromEntries(Object.keys(WHO).map(name => [name, []])), jobs = Object.keys(WHO).reverse().flatMap(name => SEEDS.map(seed => ({ name, seed })));
await Promise.all([0, 1].map(() => new Promise((done, fail) => {
  const w = new Worker(new URL(import.meta.url), { workerData: MUCH }), next = () => { const job = jobs.shift(); if (job) w.postMessage(job); else { void w.terminate(); done(); } };
  w.on('message', ({ name, r }) => { all[name].push(r); next(); }); w.on('error', fail); next();
})));
function together(list) {
  const add = k => list.reduce((o, r) => { for (const [id, n] of Object.entries(r[k])) o[id] = (o[id] ?? 0) + n; return o; }, {}), dist = list.flatMap(r => r.dist).sort((a, b) => a - b), perWalk = list.flatMap(r => r.perWalk), met = add('met');
  const per = (n, of) => Object.fromEntries(Object.keys(of).filter(k => of[k] >= FEW).map(k => [k, 100 * (n[k] ?? 0) / of[k]]));
  return { at: p => dist[Math.floor(dist.length * p)], falls: per(add('fell'), met), phrases: per(add('phrases'), add('said')), saves: add('saves'), lids: list.reduce((n, r) => n + r.lids, 0) / perWalk.length, met, perWalk, gags: perWalk.reduce((a, b) => a + b, 0) / perWalk.length };
}

const seen = Object.fromEntries(Object.entries(all).map(([name, list]) => [name, together(list)])), names = Object.keys(WHO), f = (n, d = 1) => (n === undefined ? '-' : n.toFixed(d)).padStart(10);
console.log(`${''.padEnd(22)}${names.map(n => n.padStart(10)).join('')}`);
for (const [what, p] of [['a quarter falls by, m', 0.25], ['middle walk, m', 0.5], ['three quarters by, m', 0.75], ['95 in 100 by, m', 0.95]]) console.log(what.padEnd(22) + names.map(n => f(seen[n].at(p), 0)).join(''));
console.log('falls per 100 met');
for (const id of Object.keys(c.SIZE).filter(id => id !== 'kerb').sort((a, b) => (seen.newcomer.falls[b] ?? 0) - (seen.newcomer.falls[a] ?? 0))) console.log(`  ${id.padEnd(20)}${names.map(n => f(seen[n].falls[id])).join('')}   met ${names.map(n => seen[n].met[id] ?? 0).join(' / ')}`);
console.log(`${'gags in a walk'.padEnd(22)}${names.map(n => f(seen[n].gags, 2)).join('')}`);
console.log(`${'thrown on by a lid that he did not aim for'.slice(0, 22).padEnd(22)}${names.map(n => f(seen[n].lids, 2)).join('')}   (not aimed for, and not in a row)`);
for (const n of names) console.log(`${n}: ${Object.entries(seen[n].saves).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k} ${(100 * v / seen[n].perWalk.length).toFixed(0)}`).join(', ') || 'no gags'} in 100 walks; walks with none, one, two, more: ${[0, 1, 2].map(k => Math.round(100 * seen[n].perWalk.filter(g => g === k).length / seen[n].perWalk.length)).join(', ')}, ${Math.round(100 * seen[n].perWalk.filter(g => g > 2).length / seen[n].perWalk.length)} %`);
for (const n of names) console.log(`${n}, falls per 100 things of a sentence: ${Object.entries(seen[n].phrases).sort((a, b) => b[1] - a[1]).slice(0, 8).map(([k, v]) => `${k} ${v.toFixed(1)}`).join(', ')}`);

// ---------- the limits. docs/V11.md, and docs/STORY.md section 18 for what was moved and why
const problems = [], must = (ok, what) => { if (!ok) problems.push(what); }, between = (n, a, b) => n >= a && n <= b, WAS = { p95: 729, practised: { crossout: 1.8, ducks: 0.8, undrawn: 1.4, jogger: 1.2, lamp: 0.6, bin: 0.8, cone: 0.4, barrier: 0.6, washing: 0.2, hammock: 0.3, bikes: 0.2 } }; // version 1.0, three times as many walks
for (const [name, most] of [['newcomer', 12], ['ordinary', 6]]) for (const [id, n] of Object.entries(seen[name].falls)) must(n <= most, `${name}: ${n.toFixed(1)} of 100 fall at the ${id}, and no more than ${most} should`);
for (const [id, n] of Object.entries(seen.practised.falls)) { const met = seen.practised.met[id], was = WAS.practised[id] ?? 0; must(n <= was + 1 + 2 * Math.sqrt(100 * Math.max(was, 1) / met), `practised: ${n.toFixed(1)} of 100 fall at the ${id}, it was ${was}`); } // hardly changes: one more, and what chance does with so few of them
must(between(seen.newcomer.at(0.5), 130, 190), `newcomer: the middle walk is ${seen.newcomer.at(0.5).toFixed(0)} m, and should be 130 to 190`);
must(between(seen.ordinary.at(0.5), 240, 420), `ordinary: the middle walk is ${seen.ordinary.at(0.5).toFixed(0)} m, and should be 240 to 420`);
must(seen.ordinary.at(0.95) <= WAS.p95 * 1.8, `ordinary: 5 in 100 get further than ${seen.ordinary.at(0.95).toFixed(0)} m, and it should still be hard out there (${(WAS.p95 * 1.8).toFixed(0)})`);
must(between(seen.ordinary.gags, 0.45, 2) && between(seen.ordinary.gags + seen.ordinary.lids, 1, 4), `ordinary: ${seen.ordinary.gags.toFixed(2)} gags in a walk, and ${seen.ordinary.lids.toFixed(2)} lids`);
must(seen.practised.gags < 0.5, `practised: ${seen.practised.gags.toFixed(2)} gags in a walk. Somebody good does not need them`);
console.log(problems.length ? `\n${problems.map(p => `PROBLEM  ${p}`).join('\n')}` : '\nWithin the limits.');
process.exitCode = problems.length ? 1 : 0;
