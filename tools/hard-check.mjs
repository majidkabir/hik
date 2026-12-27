// Is it hard in the right way? Prints docs/STORY.md section 17 for three players with human thumbs, and fails outside its limits.
//   node tools/hard-check.mjs [part of the usual number of walks]   (four minutes on two free processors; 0.33 is a quick look in a third of the time, and decides nothing)
// A clear mistake ends the walk. A near one is a gag. This counts both: falls for every 100 of a thing that he met, and how often a gag took him past it.
import { availableParallelism } from 'node:os';
import { isMainThread, parentPort, Worker, workerData } from 'node:worker_threads';
import { loadCore } from './core.mjs';

// Nobody is stopped early any more: the practised player used to be taken off the street after 240 s, and so nobody saw how long he walks. 900 s is where this check gives up on him.
const c = await loadCore(), MUCH = +(isMainThread ? process.argv[2] : workerData) || 1, LONGEST = { newcomer: 400, ordinary: 400, practised: 900 }, SEEDS = [4242, 77, 1999, 31, 508, 6001];
/** `walks`: three times what it was until 1.2.3. A third of this is the first 40 goes of each save, which are the kindest ones, and its middle walk moves by 40 m from one roll of the dice to the next: the same game passed and failed. `was`: version 1.0, measured in the same way with as many as now. */
const WHO = {
  newcomer: { who: { reaction: 0.32, shaky: 0.09, lapse: 0.12, lapseBy: 0.28, brave: true }, walks: 1440 },
  ordinary: { who: { reaction: 0.25, shaky: 0.065, lapse: 0.06, lapseBy: 0.28, brave: true }, walks: 720 },
  practised: { who: c.PRACTISED, walks: 108 },
};
const FEW = 40; // met less often than this says nothing

/** One save, one go after the other. */
function evening(name, seed) {
  const { who, walks } = WHO[name];
  const r = { met: {}, fell: {}, dist: [], time: [], still: 0, said: {}, phrases: {}, saves: {}, perWalk: [], lids: 0 }, count = (o, k) => { o[k] = (o[k] ?? 0) + 1; };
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
    } else { r.still++; run.fallen = { kind: 'trip', by: 'bin', t: 9, vy: 0 }; } // enough; the next one
    r.dist.push(run.body.x); r.time.push(run.t); r.perWalk.push(gags);
    while (!g.over) g.step();
    g.restart(); g.drainEvents();
  }
  return r;
}
if (!isMainThread) {
  parentPort.on('message', ({ name, seed }) => parentPort.postMessage({ name, r: evening(name, seed) }));
  await new Promise(() => {}); // until it is told to stop
}
/** Two at a time, because one alone takes twice as long; up to four where there are the processors for it. The numbers do not depend on it. */
const all = Object.fromEntries(Object.keys(WHO).map(name => [name, []])), jobs = Object.keys(WHO).reverse().flatMap(name => SEEDS.map(seed => ({ name, seed })));
await Promise.all(Array.from({ length: Math.max(2, Math.min(4, availableParallelism())) }, () => new Promise((done, fail) => {
  const w = new Worker(new URL(import.meta.url), { workerData: MUCH }), next = () => { const job = jobs.shift(); if (job) w.postMessage(job); else { void w.terminate(); done(); } };
  w.on('message', ({ name, r }) => { all[name].push(r); next(); }); w.on('error', fail); next();
})));
function together(list) {
  const add = k => list.reduce((o, r) => { for (const [id, n] of Object.entries(r[k])) o[id] = (o[id] ?? 0) + n; return o; }, {}), dist = list.flatMap(r => r.dist).sort((a, b) => a - b), time = list.flatMap(r => r.time).sort((a, b) => a - b), perWalk = list.flatMap(r => r.perWalk), met = add('met');
  const per = (n, of) => Object.fromEntries(Object.keys(of).filter(k => of[k] >= FEW).map(k => [k, 100 * (n[k] ?? 0) / of[k]]));
  return { at: p => dist[Math.floor(dist.length * p)], seconds: p => time[Math.floor(time.length * p)], still: 100 * list.reduce((n, r) => n + r.still, 0) / time.length, falls: per(add('fell'), met), phrases: per(add('phrases'), add('said')), saves: add('saves'), lids: list.reduce((n, r) => n + r.lids, 0) / perWalk.length, met, perWalk, gags: perWalk.reduce((a, b) => a + b, 0) / perWalk.length };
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
const problems = [], must = (ok, what) => { if (!ok) problems.push(what); }, between = (n, a, b) => n >= a && n <= b, WAS = { p95: 729, practised: { crossout: 1.8, ducks: 0.8, undrawn: 1.4, jogger: 1.2, lamp: 0.6, bin: 0.8, cone: 0.4, barrier: 0.6, washing: 0.2, hammock: 0.3, bikes: 0.2, cat: 1, sprinkler: 1, cyclist: 1, hose: 1, boom: 1, beachball: 1, trampoline: 1 } }; // version 1.4: cat and sprinkler were not there to be measured. This is what they are meant to be for somebody good: no harder than a bin // version 1.0, three times as many walks
for (const [name, most] of [['newcomer', 12], ['ordinary', 6]]) for (const [id, n] of Object.entries(seen[name].falls)) must(n <= most, `${name}: ${n.toFixed(1)} of 100 fall at the ${id}, and no more than ${most} should`);
for (const [id, n] of Object.entries(seen.practised.falls)) { const met = seen.practised.met[id], was = WAS.practised[id] ?? 0; must(n <= was + 1 + 2 * Math.sqrt(100 * Math.max(was, 1) / met), `practised: ${n.toFixed(1)} of 100 fall at the ${id}, it was ${was}`); } // hardly changes: one more, and what chance does with so few of them
must(between(seen.newcomer.at(0.5), 130, 190), `newcomer: the middle walk is ${seen.newcomer.at(0.5).toFixed(0)} m, and should be 130 to 190`);
must(between(seen.ordinary.at(0.5), 240, 480), `ordinary: the middle walk is ${seen.ordinary.at(0.5).toFixed(0)} m, and should be 240 to 480`);
// Since 1.5 there are new things out there every hundred metres or so, and they are made to be reached: both upper limits were raised for that (Majid: whoever gets further should always meet something new).
must(seen.ordinary.at(0.95) <= WAS.p95 * 2.2, `ordinary: 5 in 100 get further than ${seen.ordinary.at(0.95).toFixed(0)} m, and it should still be hard out there (${(WAS.p95 * 2.2).toFixed(0)})`);
must(between(seen.ordinary.gags, 0.45, 2) && between(seen.ordinary.gags + seen.ordinary.lids, 1, 4), `ordinary: ${seen.ordinary.gags.toFixed(2)} gags in a walk, and ${seen.ordinary.lids.toFixed(2)} lids`);
must(seen.practised.gags < 0.5, `practised: ${seen.practised.gags.toFixed(2)} gags in a walk. Somebody good does not need them`);
console.log(problems.length ? `\n${problems.map(p => `PROBLEM  ${p}`).join('\n')}` : '\nWithin the limits.');

// ---------- known, and not mended by numbers: docs/STORY.md section 18. Printed so that it is seen; it fails nothing until version 1.4 has an answer
const good = seen.practised, asked = [30, 120];
console.log('\nOPEN FOR VERSION 1.4 (this fails nothing yet): for somebody good the walk does not end');
console.log(`${'  walk, seconds'.padEnd(22)}${names.map(n => n.padStart(10)).join('')}`);
for (const [what, p] of [['  a quarter under', 0.25], ['  middle walk', 0.5], ['  a quarter over', 0.75]]) console.log(what.padEnd(22) + names.map(n => f(seen[n].seconds(p), 0)).join(''));
console.log(`${'  still walking, %'.padEnd(22)}${names.map(n => f(seen[n].still, 0)).join('')}   when this check stops them, after ${names.map(n => LONGEST[n]).join(', ')} s`);
console.log(`  The practised middle walk is ${good.seconds(0.5).toFixed(0)} s and ${good.at(0.5).toFixed(0)} m; walks of ${asked[0]} to ${asked[1]} s were asked for${good.seconds(0.5) <= asked[1] ? ', and that is what it is' : ''}. Speed and tighter gaps do not shorten it; it needs rules of its own.`);
process.exitCode = problems.length ? 1 : 0;
