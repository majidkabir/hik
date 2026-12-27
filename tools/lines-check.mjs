// Is there always something of his own to walk to? Prints, for one save played from the very first go, how often a walk passes a chalk line or ends just short of one
// (docs/STORY.md section 7: the outline where the last walk ended, the line of this sitting, the record line), and fails if that is less than half of the walks from the 30th on.
//   node tools/lines-check.mjs [who] [goes] [seed]     who: newcomer, ordinary (default), practised. A sitting is 15 goes: then the game is opened again.
// "Passes": he walked over it, the event `line` or `record`. "Just short": the walk ended at four fifths of the way to it, or more.
import { loadCore } from './core.mjs';

const c = await loadCore();
const WHO = { newcomer: { reaction: 0.32, shaky: 0.09, lapse: 0.12, lapseBy: 0.28, brave: true }, ordinary: { reaction: 0.25, shaky: 0.065, lapse: 0.06, lapseBy: 0.28, brave: true }, practised: c.PRACTISED };
const name = process.argv[2] in WHO ? process.argv[2] : 'ordinary', GOES = +process.argv[3] || 300, seed = +process.argv[4] || 4242, SITTING = 15, FROM = 30, LONGEST = 900, who = WHO[name];
const save = c.createProgress(), g = c.createGame({ seed, save, firstRun: true }), bot = c.createBot(g, who, seed + 1, c.wisher(who.shaky, c.createRandom(seed + 2)));
const goes = [];
g.press(); g.release();
for (let i = 0; i < GOES; i++) {
  const { run } = g, drawn = { record: run.texts.find(t => t.style === 'record')?.x, last: run.texts.find(t => t.style === 'last')?.x, sitting: run.texts.find(t => t.style === 'sitting')?.x }, both = !!run.texts.find(t => t.style === 'last')?.both;
  const passed = new Set(); let home = false;
  while (!run.fallen && run.t < LONGEST && g.run === run) {
    bot.play(); g.step();
    if (run.home?.phase === 'lock' && run.home.t > 1) { g.release(); home = true; } // he is let in
    if (run.home && c.rested(run.home)) { g.press(); g.release(); }
    for (const e of g.drainEvents()) if (e.type === 'record' && drawn.record !== undefined) passed.add('record');
    for (const e of g.drainLines()) passed.add(e.id);
  }
  const x = Math.max(0, Math.floor(run.body.x)), t = run.t;
  if (!run.fallen && g.run === run) run.live.push({ ...c.wake({ key: -9, id: 'bin', x: run.body.x, w: 0.5, lo: 0, hi: 9 }) }); // long enough
  for (let k = 0; k < 3000 && !g.over && g.run === run; k++) g.step();
  const short = Object.entries(drawn).filter(([id, at]) => at !== undefined && !passed.has(id) && x <= at && x >= 0.8 * at).map(([id]) => id);
  const says = run.texts.find(q => /^(last|sitting)(Short|Past|Same)$|^best$|^newBest$/.test(q.key))?.key;
  goes.push({ i, x, t, drawn, both, passed: [...passed], short, says, home });
  if ((i + 1) % SITTING === 0) g.newSitting(); // put away, and opened again: the next go begins another sitting
  if (g.run === run) g.restart(); g.drainEvents(); g.drainLines();
}

const pct = (list, f) => (list.length ? (100 * list.filter(f).length / list.length).toFixed(0) : '-').padStart(5), mid = l => [...l].sort((a, b) => a - b)[l.length >> 1] ?? 0;
const hit = r => r.passed.length > 0 || r.short.length > 0, any = id => r => r.passed.includes(id) || r.short.includes(id);
console.log(`${name}: ${GOES} goes with one save from the very first one, a new sitting every ${SITTING} goes; ${(goes.reduce((a, r) => a + r.t, 0) / 60).toFixed(0)} minutes of walking`);
console.log('% of the walks              goes  middle m   drawn: outline  line  record   passes: outline  line  record   just short: outline  line  record   outline or line   any line');
const row = (label, l) => console.log(`${label.padEnd(26)}${String(l.length).padStart(6)}${String(mid(l.map(r => r.x))).padStart(10)}  ${pct(l, r => r.drawn.last !== undefined).padStart(14)}${pct(l, r => r.drawn.sitting !== undefined).padStart(6)}${pct(l, r => r.drawn.record !== undefined).padStart(8)}  ${pct(l, r => r.passed.includes('last')).padStart(16)}${pct(l, r => r.passed.includes('sitting')).padStart(6)}${pct(l, r => r.passed.includes('record')).padStart(8)}  ${pct(l, r => r.short.includes('last')).padStart(20)}${pct(l, r => r.short.includes('sitting')).padStart(6)}${pct(l, r => r.short.includes('record')).padStart(8)}  ${pct(l, r => any('last')(r) || any('sitting')(r)).padStart(16)}${pct(l, hit).padStart(11)}`);
for (const [a, b] of [[0, 15], [15, 30], [30, 60], [60, 120], [120, 210], [210, GOES]]) if (a < GOES) row(`goes ${a + 1} to ${Math.min(b, GOES)}`, goes.slice(a, b));
const late = goes.slice(FROM), within = n => late.filter(r => (r.i % SITTING) === n);
row(`from go ${FROM + 1} on`, late);
row('  the 1st of a sitting', within(0)); row('  the 2nd', within(1)); row('  the 5th', within(4)); row('  the 10th to 15th', late.filter(r => r.i % SITTING >= 9));
console.log(`from go ${FROM + 1} on, what was said under the metres, %: ${Object.entries(late.reduce((o, r) => ({ ...o, [r.says ?? 'nothing']: (o[r.says ?? 'nothing'] ?? 0) + 1 }), {})).sort((a, b) => b[1] - a[1]).map(([k, n]) => `${k} ${(100 * n / late.length).toFixed(0)}`).join(', ')}`);
console.log(`the outline also stood for the sitting in ${pct(late, r => r.both).trim()} % of the walks; walks that ended at home: ${goes.filter(r => r.home).length}; the record at the end: ${save.best} m`);
const share = late.length ? late.filter(hit).length / late.length : 1, old = late.length ? late.filter(any('record')).length / late.length : 1;
console.log(`\nFrom go ${FROM + 1} on ${(100 * share).toFixed(0)} % of the walks pass a line or end just short of one; with the record line alone it would be ${(100 * old).toFixed(0)} %.`);
console.log(share >= 0.5 ? 'At least half: as it should be.' : 'PROBLEM  less than half of the walks have a line of their own to walk to');
process.exitCode = share >= 0.5 ? 0 : 1;
