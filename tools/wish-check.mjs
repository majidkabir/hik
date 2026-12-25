// How many goes does her list last for somebody who tries?   node tools/wish-check.mjs [evenings]   (about two minutes)
// Players on the real game, each with one save from the first wish until everything has come true. They read the list and try; they do not get better at it.
import { loadCore } from './core.mjs';

const c = await loadCore(), N = +process.argv[2] || 8, MOST = 250, LONGEST = 240;
const WHO = { clumsy: { ...c.CLUMSY }, practised: { ...c.PRACTISED } };
const middle = list => [...list].sort((a, b) => a - b)[list.length >> 1], f = n => (Number.isFinite(n) ? n.toFixed(0) : 'never');

function evening(who, seed) {
  const save = { ...c.createProgress(), firstDone: true, walks: 3 }, g = c.createGame({ seed, save }), bot = c.createBot(g, who, seed + 1, c.wisher(who.shaky, c.createRandom(seed + 2)));
  const at = {}, hung = {}, let_go = {}; let twenty = Infinity, home = Infinity, all = Infinity, t = 0, i = 0;
  g.press(); g.release();
  for (; i < MOST && save.wishes.length < c.WISHES.length; i++) {
    const { run } = g; for (const id of run.errand.list) hung[id] = (hung[id] ?? 0) + 1;
    while (!run.fallen && run.t < LONGEST && g.run === run) {
      bot.play(); g.step(); g.drainEvents();
      if (run.home?.phase === 'lock' && run.home.t > 1) { g.release(); home = Math.min(home, i + 1); }
      if (run.home && c.rested(run.home)) { g.press(); g.release(); }
    }
    t += run.t;
    for (const id of run.errand.done) at[id] = i + 1;
    if (!run.fallen && g.run === run) run.live.push({ ...c.wake({ key: -9, id: 'bin', x: run.body.x, w: 0.5, lo: 0, hi: 9 }) }); // enough; the next one
    for (let k = 0; k < 3000 && !g.over && g.run === run; k++) { run.sandwich = false; run.hats = 0; g.step(); }
    for (const q of run.errand.slip ?? []) if (q.id === 'neverMind') let_go.n = (let_go.n ?? 0) + 1;
    if (save.wishes.length >= 20) twenty = Math.min(twenty, i + 1);
    if (g.run === run) g.restart(); g.drainEvents();
  }
  if (save.wishes.length >= c.WISHES.length) all = i;
  return { at, hung, twenty, home, all, t, goes: i, letGo: let_go.n ?? 0 };
}

let bad = false;
for (const [name, who] of Object.entries(WHO)) {
  const list = Array.from({ length: N }, (_, i) => evening(who, 100 + i * 37)), of = k => list.map(e => e[k]).sort((a, b) => a - b);
  console.log(`\n${name}, ${N} evenings: 20 wishes after ${f(middle(of('twenty')))} goes (${f(of('twenty')[0])} to ${f(of('twenty').at(-1))}), home after ${f(middle(of('home')))}, all of them after ${f(middle(of('all')))} (${f(of('all')[0])} to ${f(of('all').at(-1))}); let go ${(list.reduce((a, e) => a + e.letGo, 0) / N).toFixed(1)} times; ${(middle(list.map(e => e.t / 60))).toFixed(0)} minutes`);
  console.log('   goes on the list until it came true, on average:', c.WISHES.map(({ id }) => { const done = list.filter(e => e.at[id]).length; return `${id} ${(list.reduce((a, e) => a + (e.hung[id] ?? 0), 0) / Math.max(1, done)).toFixed(1)}${done < N ? ` (${done} of ${N})` : ''}`; }).join(', '));
  if (!(middle(of('home')) >= 30 && middle(of('home')) <= 90) || middle(list.map(e => e.t / 60)) < 60) bad = true;
}
console.log(bad ? '\nPROBLEM  home should take somebody who tries 30 to 90 goes, and all of it an hour or more' : '\nWithin the limits.');
process.exitCode = bad ? 1 : 0;
