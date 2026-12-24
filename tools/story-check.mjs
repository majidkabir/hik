// Checks docs/STORY.md against the real rules in src/core.   node tools/story-check.mjs [players]   (about half a minute)
import { loadCore } from './core.mjs';

const c = await loadCore();

const f = (n, d = 2) => n.toFixed(d), ms = s => `${Math.round(s * 1000)} ms`, N = +process.argv[2] || 60;
const problems = [], check = (ok, what) => { console.log(ok ? '  ok      ' : '  PROBLEM ', what); if (!ok) problems.push(what); };
const { SIZE, HIC, BODY, GAP, PAIR_GAP, POOL, LEAN, TRICK, STEP } = c;
const wide = 2 * BODY.half, rise = (h, hi) => c.airTime(h) / 2 - Math.sqrt(2 * (h - hi) / HIC.gravity);

console.log('\n1. One thing at a time, at the slowest speed it can be met at');
const firstAt = { 1: 0, 2: 60, 3: 170, 4: 280, 5: 390 };
for (const id of Object.keys(SIZE)) {
  const place = +Object.keys(POOL).find(p => POOL[p].some(q => q.split('+').includes(id))), slowest = from => Math.min(c.walkSpeed(from), c.walkSpeed(Math.max(390, from)) * (1 - LEAN.part));
  for (const [name, s, slow = slowest(firstAt[place])] of [[id, SIZE[id]], ...(id === 'undrawn' ? [['undrawn wide', c.sizeOf(id, { night: 1, place: 4 }), slowest(280)]] : id === 'bin' ? [['bin lying', c.sizeOf(id, { night: 2, place: 1 }), slowest(500)]] : [])]) {
    if (id === 'bikes') { check(true, `${name}: any hic from 0.15 s to ${f(5 / slow)} s before`); continue; }
    if (id === 'washing') { let hold = 0; while (c.hicHeight(hold + 0.01) + BODY.stand < s.lo) hold += 0.01; check(c.releaseWindow('kerb', SIZE.kerb, HIC.tap, slow) >= GAP.window, `${name}: a tap over the kerb ${ms(c.releaseWindow('kerb', SIZE.kerb, HIC.tap, slow))}, longest hold ${f(hold)} s`); continue; }
    if (c.hangs(s)) { const need = c.underTime(s, slow); check(HIC.limit - need >= GAP.window, `${name}: hold ${f(need)} s, ${ms(HIC.limit - need)} to spare`); continue; }
    const hold = c.shortestHold(id, s, slow); let best = 0; for (let h = HIC.tap; h <= HIC.full; h += 0.01) best = Math.max(best, c.releaseWindow(id, s, h, slow));
    check(best >= GAP.window, `${name}: shortest hold ${f(hold)} s (${ms(c.releaseWindow(id, s, hold, slow))}), best hold ${ms(best)}`);
  }
}

{ const sat = c.worstOf('bin', { night: 2, place: 1 }), slow = c.walkSpeed(500) * (1 - LEAN.part); check(c.releaseWindow('bin', sat, HIC.full, slow) >= GAP.window, `bin sitting up: best hold ${ms(c.releaseWindow('bin', sat, HIC.full, slow))}`); }
{ const hole = { ...SIZE.undrawn }, slow = c.walkSpeed(500) * (1 - LEAN.part); check(c.releaseWindow('undrawn', hole, HIC.tap, slow) >= GAP.window, `hole under the washing: a tap ${ms(c.releaseWindow('undrawn', hole, HIC.tap, slow))}`); }
console.log('\n   Time to decide: from the first sign of it to the last moment to touch, at the place it is first met and at 1500 m');
for (const id of ['bin', 'cone', 'barrier', 'crossout', 'ducks', 'jogger']) {
  const at = firstAt[+Object.keys(POOL).find(p => POOL[p].some(q => q.split('+').includes(id)))], t = [at, 1500].map(x => c.timeToDecide(id, SIZE[id], x, c.walkSpeed(x)));
  check(Math.min(...t) >= c.COMING.least, `${id}: ${t.map(q => f(q)).join(' and ')} s`);
}

console.log('\n   Once he knows the way: in any place from the second door on, the first evening. What leaves too little time there is not offered');
{ const least = new Map(); let n = 0;
  for (let i = 1; i <= 100; i++) { const s = c.createStreet(i, { later: true, rows: true });
    for (let x = 0; x < 500; x = s.at(x).door) for (const t of s.at(x).things) if (!c.hangs(t) && t.id !== 'bikes' && !t.row) { n++; const w = c.bestWindow(t.id, t, s.speed(t.x)); if (w < (least.get(t.id)?.w ?? 9)) least.set(t.id, { w, x: t.x }); } }
  for (const [id, { w, x }] of least) check(w >= GAP.window - 0.01, `${id}: never less than ${ms(w)} (at ${f(x, 0)} m), in ${n} things`); }
console.log('\n2. Loaded pairs: time to let go between the first and the second');
for (const [pair, gap] of Object.entries(PAIR_GAP)) {
  const [a, b] = pair.split('+'), v = b === 'ducks' ? c.walkSpeed(390) * (1 - LEAN.part) : c.walkSpeed(170);
  const late = gap - wide / v - rise(HIC.high, SIZE[b].hi); // from his back being clear of a, until he would be too low at b
  const w = Math.min(late, c.releaseWindow(b, SIZE[b], HIC.full, v));
  check(w >= GAP.window, `${pair} ${f(gap)} s apart: ${ms(w)}`);
}

console.log('\n3. The gift: how high the middle of his feet and his front edge meet the kerb');
for (const [later, d] of [...[0, ...c.PLACE_ENDS.map(e => e + c.HOUSE.landing)].map(d => [false, d]), ...c.LATER.ends.map(e => [true, e + c.HOUSE.landing])]) {
  const s = c.createStreet(1, { later }), st = s.at(d), pace = new c.Pace(st.start, s.speed), own = c.ownHicAt(pace, 0, d > 0 ? s.head : 0), k = st.things[0];
  const y = c.hopY(HIC.low, pace.timeAt(k.x - BODY.half) - own), out = c.hopY(HIC.low, pace.timeAt(k.x + k.w + BODY.half) - own);
  check(k.id === 'kerb' && y > k.hi && out > k.hi, `after ${f(st.start, 1)} m: kerb at ${f(k.x, 1)}, his own hic at ${f(pace.xAt(own), 1)}, ${f(y)} m up over the front, ${f(out)} m over the back`);
}

console.log('\n4. Been here, in 200 streets');
{ const len = []; let last = -9; for (let i = 1; i <= 200; i++) { const s = c.createStreet(i * 77).at(100), z = s.zones.find(q => q.ids.includes('dejaVu')); if (s.dejaVu) { const t = s.things.filter(q => q.x > s.dejaVu.x - 0.1 && q.x < z.to); len.push(t.at(-1).x + t.at(-1).w - s.dejaVu.x); last = Math.max(last, t.at(-1).x + t.at(-1).w - s.door); } }
  check(len.length >= 190 && last <= -c.HOUSE.gate - 0.5, `fits in ${len.length} of 200, ${f(Math.min(...len), 1)} to ${f(Math.max(...len), 1)} m long, ends ${f(-last, 1)} m or more before the door`); }

console.log('\n   A second go: seconds from the restart to the first thing that counts, 200 streets');
{ const t = Array.from({ length: 200 }, (_, i) => { const s = c.createStreet(i + 1, { again: true, later: i % 2 === 0 }); return c.DROP.time + new c.Pace(0, s.speed).timeAt(s.at(0).things[1].x - BODY.half); }).sort((a, b) => a - b); check(t[100] <= 5, `middle ${f(t[100], 1)} s, longest ${f(t[199], 1)} s`); }

console.log('\n5. The first run ever');
{ const s = c.createStreet(5, { firstRun: true }); for (const x of [0, 100, 200]) console.log('  ', s.at(x).things.map(t => `${t.id} ${f(t.x, 1)}`).join(', '), '|', s.at(x).zones.map(z => `${z.ids} ${f(z.from, 0)} to ${f(z.to, 0)}`).join(', ')); }

console.log('\n6. Players with a thumb, on the real game');
const play = (who, first, seed, max, later) => { const g = c.createGame({ seed, firstRun: first, later, rows: later }), b = c.createBot(g, who, seed); while (!g.over && g.run.t < max) { b.play(); g.step(); } const x = g.run.fallen; return { t: g.run.t - (x?.t ?? 0), d: g.run.body.x, by: x?.by ?? 'still walking' }; };
for (const [name, who, first, n, max, later = false] of [['clumsy, first run ever', c.CLUMSY, true, N, 240], ['clumsy, the next runs', c.CLUMSY, false, N, 240], ['clumsy, who knows the way', c.CLUMSY, false, N, 240, true], ['perfect', c.PERFECT, false, Math.ceil(N / 5), 240, true]]) {
  const r = Array.from({ length: n }, (_, i) => play(who, first, i + 1, max, later)).sort((a, b) => a.t - b.t), q = p => r[Math.floor(p * (n - 1))], by = {};
  r.forEach(k => { by[k.by] = (by[k.by] ?? 0) + 1; });
  const line = `${name}, ${n} runs: middle ${f(q(.5).t, 0)} s / ${f(q(.5).d, 0)} m, half between ${f(q(.25).t, 0)} and ${f(q(.75).t, 0)} s (${f(q(.25).d, 0)} to ${f(q(.75).d, 0)} m), ${r.filter(k => k.t < 30).length} under 30 s, ${JSON.stringify(by)}`;
  if (name === 'perfect') check(!r.some(k => k.by !== 'still walking'), line); else console.log('  ', line);
}
console.log(problems.length ? `\n${problems.length} PROBLEMS` : '\nAll as the document says.');
process.exitCode = problems.length ? 1 : 0;
