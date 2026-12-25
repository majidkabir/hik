// Somebody who has read her list and tries. For measuring how long the list lasts (tools/wish-check.mjs), and for the tests. Never part of the game.
import type { Tries } from './bot';
import type { Live } from './live';
import { Pace } from './pace';
import { airTime, hicHeight, ownEvery } from './physics';
import type { Run } from './run';
import { BODY, HIC, HOUSE, STEP } from './tuning';
import { keyMetres } from './visit';
import { meet } from './way';

/** Seconds until he is so high, on his way up with nearly all he has. */
const rise = (y: number, hold = 0.88): number => { const h = hicHeight(hold); return airTime(h) / 2 - airTime(Math.max(0, h - y)) / 2; };

/** When his own comes, in seconds from now. In the air: after the landing. */
const ownAt = ({ body: b }: Run): number => (b.afters ? HIC.afterEvery : ownEvery(b.x)) + (b.flying ? b.airFor - b.airT - b.head : -b.clock);

/** `shaky`: usual error of a touch, in seconds. `r`: his dice. */
export function wisher(shaky: number, r: () => number): Tries {
  const gauss = (): number => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r()), tried = new Set<string>();
  const open = (run: Run) => (id: Run['errand']['list'][number]): boolean => run.errand.list.includes(id) && !run.errand.done.includes(id);
  /** Lets go so that he leaves the ground at `leave` seconds from now after `hold` seconds, if there is time for that and his own hic does not come first. Once for each thing. */
  function plan(run: Run, key: string, leave: number, hold: number) {
    const b = run.body, own = ownAt(run);
    if (tried.has(key) || b.holding || (b.flying && leave < b.airFor - b.airT + 0.05) || leave - hold < STEP || leave - hold > 0.35 || (own < leave - hold + 0.04 && !b.water)) return undefined;
    tried.add(key);
    const press = run.t + leave - hold + shaky * gauss();
    return { press, release: Math.max(press + STEP, run.t + leave + shaky * gauss()) };
  }
  return {
    wants(run) {
      const is = open(run), lids = is('lid') || is('three') || is('five'), hats = is('hat') || is('hats3');
      return { lid: (q: Live) => (q.id === 'cone' ? hats || lids : lids), loud: is('loud') };
    },
    street(run) {
      const b = run.body, is = open(run), pace = new Pace(b.x, run.street.speed), when = (x: number): number => pace.timeAt(x);
      const treat = run.snacks.find(q => (q.fetch ? !run.carry : q.id === 'water' && is('quiet')) && !q.taken && q.x > b.x);
      if (treat && !run.live.some(q => q.x + q.w > b.x && q.x < treat.x + 0.4 && !q.harmless && q.id !== 'kerb')) {
        const own = b.water ? Infinity : ownAt(run), at = when(treat.x), high = treat.y - BODY.middle;
        for (const hold of treat.y > 3 ? [0.88, 1.2] : [0.45, 0.6, 0.75, 0.88, 1.05]) { // longer if his own would come before that
          const leave = at - Math.min(airTime(hicHeight(hold)) / 2, rise(high - 0.1, hold));
          if (own < leave - hold + 0.04) continue;
          return plan(run, `t${run.seed}/${treat.key}`, leave, hold);
        }
      }
      const next = run.live.filter(q => q.x > b.x + BODY.half && !q.harmless && !q.away && q.id !== 'kerb').sort((p, q) => p.x - q.x)[0];
      if (!next || next.word) return undefined;
      const at = when(next.x - BODY.half), key = `${run.seed}/${next.key}`;
      if (next.id === 'lamp' && is('lamp')) return plan(run, key, when(next.x - BODY.half - 3.8), 0.52);
      if (next.id === 'bikes' && is('bikes')) return plan(run, key, when(next.x - BODY.half - 4.5), 0.15);
      if (next.id === 'cone' && next.phrase === 'family' && is('wave')) return plan(run, key, when(next.x - BODY.half - 3.4), 0.12);
      if (['bin', 'barrier', 'crossout'].includes(next.id) && !next.asleep && !next.row && is('near')) return plan(run, key, at - rise(next.hi + 0.07), 0.88); // his trousers
      if (next.id === 'hammock' && is('hammock')) return plan(run, key, at - 0.6, 0.88);
      if (next.id === 'jogger' && is('dance')) return plan(run, key, meet(pace, next).from - 0.45, 0.5); // so that she has something to catch
      if (next.id === 'undrawn' && is('nothing')) return plan(run, key, when(next.x) + 0.15, 0.5);
      return undefined;
    },
    door(run) {
      const is = open(run), v = run.visit!, due = (keyMetres(v, run.body.x) - HOUSE.due) / run.street.speed(run.body.x);
      if (due > 0.6) return undefined;
      if (is('justYou')) return { press: run.t + due - 0.2 + shaky * gauss(), release: Infinity };
      const cm = is('eleven') ? 8 : is('sandwich') || is('two') ? 21 : is('closer') || run.carry ? 42 : undefined;
      if (cm === undefined) return undefined;
      const lead = cm < 15 ? 0.03 : 0.12;
      return { press: run.t + due - lead + shaky * gauss(), release: run.t + due + (1 - cm / 100) / HOUSE.creep + shaky * gauss() };
    },
  };
}
