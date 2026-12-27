// Band B, from 1310 m: the squeaky shoe. A parcel on the pavement; whoever walks into it has a new shoe on, and for a while everything hears him coming.
// It never ends a walk, and it never spoils a way that was proved without it: what hears him only does what a loud hiccup of his own, early enough, would have made it do (SQUEAK in tuning.ts).
import { hear } from './live';
import { say, type Run, type Session } from './run';
import { BODY, SQUEAK, STEP, TEXT } from './tuning';

/** Is the shoe on? This is the hook for whatever else should hear him coming (the baby in the pram). */
export const squeaking = (run: Run): boolean => (run.squeak ?? 0) > 0;

export function stepSqueak(run: Run, s: Session): void {
  const b = run.body, front = b.x + BODY.half;
  for (const q of run.live) if (q.id === 'squeak' && q.caught === undefined && !q.away && !b.flying && !b.bed && b.y <= 0 && front > q.x && b.x - BODY.half < q.x + q.w) { // his feet are on the pavement, and at it
    q.caught = 0; q.harmless = true;
    const known = s.progress.met.includes('squeak');
    run.squeak = SQUEAK.lasts;
    s.emit({ type: 'squeak', on: true });
    if (known && run.touched && !run.shod) { run.shod = true; say(run, 'note', 'twice.squeak', b.x + TEXT.ahead); } // the first time, the pavement says what it is called (step.ts); after that, once in a walk, what the house thinks of it
  }
  if (!squeaking(run)) return;
  run.squeak = Math.max(0, run.squeak! - STEP);
  if (!run.squeak) { s.emit({ type: 'squeak', on: false }); return; }
  if (b.flying || b.bed) return; // it squeaks when he steps on it
  for (const q of run.live) if (SQUEAK.hears.includes(q.id)) hear(q, front, s.emit, SQUEAK.loud);
}
