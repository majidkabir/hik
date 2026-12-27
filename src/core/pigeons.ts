// Version 1.4: pigeons. They are in nobody's way. A hic sends them up (live.ts); whoever arrives without one loses his hat to them, and can jump to get it back.
import { hypot, sin } from './exact';
import { hangs } from './things';
import { clamp, lerp, smooth } from './physics';
import { say, type Run, type Session } from './run';
import { BODY, PIGEONS, STEP, TEXT } from './tuning';
import { gateOf } from './visit';

/** His hat, in the claws of one of them. x, y: where it is now. from, to: where it flies from and where it waits. t: seconds since it was taken; since: seconds on this leg. n: how often he has walked under it. back: seconds since it started home. */
export interface Flown { x: number; y: number; wasX: number; wasY: number; t: number; since: number; from: [number, number]; to: [number, number]; n: number; back?: number; caught?: boolean }

/** Where it waits for him: ahead, and never where a jump would take him into something that hangs. */
function spot(run: Run): number {
  let x = run.body.x + PIGEONS.ahead;
  for (let i = 0; i < 3; i++) for (const q of run.live) if (hangs(q) && !q.harmless && x > q.x - PIGEONS.clear && x < q.x + q.w + PIGEONS.clear) x = q.x + q.w + PIGEONS.clear;
  return x;
}
const head = (run: Run): [number, number] => [run.body.x, run.body.y + BODY.stand];

export function stepPigeons(run: Run, s: Session): void {
  const b = run.body, front = b.x + BODY.half;
  for (const q of run.live) if (q.id === 'pigeons' && q.off === undefined && !q.away && front >= q.x) { // he is there, and nobody has said a word
    q.off = 0; q.harmless = true;
    const takes = run.touched && !run.hat && !run.duckling && !run.hats && !run.visit && run.rare?.id !== 'gust' && spot(run) < gateOf(run.street.at(b.x).door) - PIGEONS.ahead;
    if (takes) { const [x, y] = head(run); run.hat = { x, y, wasX: x, wasY: y, t: 0, since: 0, from: [x, y], to: [spot(run), PIGEONS.y], n: 0 }; }
    s.emit({ type: 'pigeons', hat: takes });
  }
  const h = run.hat;
  if (!h) return;
  h.t += STEP; h.since += STEP; h.wasX = h.x; h.wasY = h.y;
  if (h.back !== undefined) { // on its way to his head, wherever that is by now
    h.back += STEP; const k = smooth(h.back / PIGEONS.back), [x, y] = head(run);
    h.x = lerp(h.from[0], x, k); h.y = lerp(h.from[1], y, k);
    if (h.back >= PIGEONS.back) { run.hat = undefined; if (!run.fallen) say(run, 'note', h.caught ? 'pigeons.back' : 'pigeons.gave', b.x + TEXT.ahead); }
    return;
  }
  const k = smooth(h.since / PIGEONS.flies), bob = sin(h.t * 7) * 0.05 * k;
  h.x = lerp(h.from[0], h.to[0], k); h.y = lerp(h.from[1], h.to[1], k) + clamp(sin(k * Math.PI)) * 0.5 + bob;
  const home = (caught: boolean): void => { h.back = 0; h.caught = caught; h.from = [h.x, h.y]; s.emit({ type: 'hatBack', caught }); };
  if (run.fallen) return;
  if (k >= 1 && hypot(h.to[0] - b.x, h.to[1] - b.y - BODY.middle) <= BODY.reach) home(true); // he has jumped for it
  else if (run.visit && !run.visit.landed) home(false); // at his own gate he gets it back: he will need it
  else if (b.x - BODY.half > h.to[0] + BODY.reach) { // he has walked under it. Once more, further on; in the end it lets go
    if (++h.n >= PIGEONS.tries) home(false); else { h.from = [h.x, h.y]; h.to = [spot(run), PIGEONS.y]; h.since = 0; }
  }
}
