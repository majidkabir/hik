// Band B, from 1430 m: the kite string. Whether he has stepped over its low end is settled here, a step at a time; the part at the height of his head is a thing that hangs, like any other (live.ts).
import type { Run, Session } from './run';
import { BODY, KITE, stringAt } from './tuning';

export function stepKite(run: Run, s: Session): void {
  const b = run.body;
  for (const q of run.live) {
    if (q.id !== 'kite' || q.harmless || q.away) continue;
    const d = b.x - q.x;
    if (d < 0) continue;
    if (!q.under && d <= KITE.over) { if (b.flying && b.y > stringAt(d)) q.above = true; else { q.under = true; q.above = false; } } // his feet, above it all the way
    else if (q.above) { q.harmless = true; s.emit({ type: 'kite', over: true }); } // he has stepped over it: the rest of it is behind him
    else if (!q.under) q.under = true;
    else if (!q.caught && b.x - BODY.half >= q.x + q.w) { q.caught = 1; s.emit({ type: 'kite', over: false }); } // and out from under it
  }
}
