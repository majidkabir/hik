// Band F of the further things, from 2500 m: what each does to him. The numbers are in tuning.ts, the pieces of street with a pace of their own in belts.ts, and what the way-finder knows about them in way.ts.
// doesF() is used by the walk (step.ts) and by the copy of him that looks ahead for the x and the o (marks.ts), so that those cannot lie.
import type { FarF } from '../contract';
import { fly, type Body } from './body';
import type { Live } from './live';
import { clamp } from './physics';
import { BODY, BUBBLE, CARPET, HIC, PLANK, STEP } from './tuning';

/** What has just happened, once, for whoever wants to know: the thing, and what it did. */
export type Told = (q: Live, what: string) => void;
const over = (q: Live, b: Body): boolean => b.x >= q.x && b.x < q.x + q.w;

/** He is on the plank over the trench, and a hiccup is coming out: this is where that ends. */
export const onPlank = (live: readonly Live[], b: Body): Live | undefined => (b.flying ? undefined : live.find(q => q.id === 'plank' && !q.harmless && !q.away && b.x > q.x && b.x < q.x + q.w));
/** A hiccup has come out inside a soap bubble: it does not throw him, it takes him up. */
export function takenUp(live: readonly Live[], b: Body): Live | undefined {
  const q = live.find(o => o.id === 'bubble' && !o.harmless && !o.away && b.x > o.x && b.x < o.x + o.w);
  if (!q) return undefined;
  q.harmless = q.called = true; q.lay = q.x; b.float = 0; b.flying = true; b.slipped = false; b.airT = 0; b.airFor = BUBBLE.lasts; b.y = 0; b.vy = BUBBLE.rises;
  return q;
}
export function floatOn(b: Body): void {
  b.float! += STEP; b.airT = b.float!; b.y += BUBBLE.rises * STEP;
  if (b.float! >= BUBBLE.lasts - 1e-9) pop(b);
}
/** It pops, and he falls from where he is. */
export function pop(b: Body): void { b.float = undefined; fly(b, b.y, 0, HIC.gravity, Math.sqrt(2 * b.y / HIC.gravity)); }

/** The things of band F do to him what they do, in this step. */
export function doesF(live: readonly Live[], b: Body, tell: Told): void {
  for (const q of live) switch (q.id) {
    case 'plank': if (over(q, b) !== q.act > 0) q.act = q.act ? 0 : 1; if (q.off !== undefined) q.off += STEP; break;
    case 'bubble': // it goes where he goes; and when he is out of it, it was there
      if (!q.called) break;
      if (b.float !== undefined && q.off === undefined) { q.x = b.x - q.w / 2; q.at = Math.max(0, b.y - BUBBLE.under); } else if (q.off === undefined) { q.off = 0; tell(q, 'pop'); } else q.off += STEP;
      break;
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
    case 'plank': return { hikX: q.act && b.y <= 0 ? b.x - q.x : undefined, wobble: q.off === undefined ? 0 : clamp(1 - q.off / PLANK.wobbles) };
    case 'bubble': return q.called ? { y: q.at, pop: q.off === undefined ? undefined : clamp(q.off / BUBBLE.pops), from: (q.lay ?? q.x) - q.x } : undefined;
    default: return undefined;
  }
}
