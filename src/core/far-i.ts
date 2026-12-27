// Band I (4000 to 4950 m, things-100.md 81 to 90): what the things there do to him, for the walk (step.ts) and, where it matters for the x and the o, for the copy of him that looks ahead (marks.ts).
import type { ObstacleView } from '../contract';
import type { Live } from './live';
import { clamp } from './physics';
import type { Run, Session } from './run';
import { did, note } from './step';
import { BODY, SCARECROW, STEP } from './tuning';

/** The scarecrow. He comes by, and somebody lifts a hat to the other one. */
function greeted(run: Run, s: Session, q: Live): void {
  if (q.caught !== undefined) { q.caught += STEP; return; }
  if (q.away || q.x - run.body.x - BODY.half > SCARECROW.sees) return;
  q.caught = 0; did(run, s, q, 'greet');
}
/** One step of all of them. */
export function stepFarI(run: Run, s: Session): void {
  for (const q of run.live) {
    if (q.id === 'scarecrow') { greeted(run, s, q); if (q.passed) note(run, q.id); }
  }
}
/** What the picture needs to know about them. */
export function farIView(q: Live): Partial<ObstacleView> {
  if (q.id === 'scarecrow') return { greet: q.caught === undefined ? undefined : clamp(Math.min(q.caught / 0.35, (SCARECROW.greets - q.caught) / 0.3)) };
  return {};
}
