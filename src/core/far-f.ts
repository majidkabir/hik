// Band F of the further things, from 2500 m: what each does to him. The numbers are in tuning.ts, the pieces of street with a pace of their own in belts.ts, and what the way-finder knows about them in way.ts.
// doesF() is used by the walk (step.ts) and by the copy of him that looks ahead for the x and the o (marks.ts), so that those cannot lie.
import type { FarF } from '../contract';
import type { Body } from './body';
import type { Live } from './live';
import { clamp } from './physics';
import { BODY, CARPET } from './tuning';

/** What has just happened, once, for whoever wants to know: the thing, and what it did. */
export type Told = (q: Live, what: string) => void;
const over = (q: Live, b: Body): boolean => b.x >= q.x && b.x < q.x + q.w;

/** The things of band F do to him what they do, in this step. */
export function doesF(live: readonly Live[], b: Body, tell: Told): void {
  for (const q of live) switch (q.id) {
    case 'walkway': if (over(q, b) !== q.act > 0) { q.act = q.act ? 0 : 1; if (q.act) tell(q, 'on'); } break;
    case 'carpet': { // his own hiccups rest while he is on it
      if (q.caught === undefined && q.x - b.x - BODY.half < CARPET.starts) { q.caught = 0; tell(q, 'unrolls'); }
      const on = over(q, b); if (on && !b.flying) { b.clock = 0; b.afters = 0; if (!q.called) { q.called = true; tell(q, 'on'); } }
      q.act = on ? 1 : 0; break;
    }
    default: break;
  }
}
/** What there is to see of it. */
export function viewF(q: Live, b: Body): FarF | undefined {
  switch (q.id) {
    case 'carpet': return { len: q.w * clamp((CARPET.starts - (q.x - b.x - BODY.half)) / (CARPET.starts - CARPET.ends)) };
    default: return undefined;
  }
}
