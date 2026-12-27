// Band B, from 1460 m: the neighbour with a cure. For the street and the way-finder his fence is a thing that hangs low, like a lamp post 2.4 m wide: the way that is proved holds its breath along it.
// Here is what happens to whoever does not: nothing stops him, and it comes double.
import type { Body } from './body';
import { say, type Run, type Session } from './run';
import { BODY, CURE, STEP, TEXT } from './tuning';

/** One more small hiccup, a second from now, or a second after he lands. Not for whoever cannot have any. */
function double(b: Body): void {
  if (b.water > 0 || b.cured > 0) return;
  b.afters = Math.max(1, b.afters);
  if (!b.flying) b.clock = 0;
}
export function stepCure(run: Run, s: Session): void {
  const b = run.body, front = b.x + BODY.half;
  if (run.cure) run.cure.t += STEP;
  for (const q of run.live) {
    if (q.id !== 'cure' || q.away) continue;
    if (q.caught !== undefined) { q.caught += STEP; continue; }
    if (!q.called && q.x - front < CURE.tells) { q.called = true; s.emit({ type: 'cure', phase: 'says' }); }
    if (front <= q.x) continue;
    const out = b.x - BODY.half >= q.x + q.w;
    if (b.holding && !out) continue; // so far, so good
    const did = b.holding; // out at the far end, with a finger still down
    q.caught = 0; q.harmless = true; q.did = did; run.cure = { t: 0, did };
    if (!did) double(b);
    s.emit({ type: 'cure', phase: did ? 'did' : 'didnt' });
    if (s.progress.met.includes('cure') && run.touched && !run.advised) { run.advised = true; say(run, 'note', 'twice.cure', q.x + q.w + TEXT.ahead); }
  }
}
