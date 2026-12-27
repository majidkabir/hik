// Band G (3000 to 3500 m, things-100.md 66 to 73): what the things there do, for the walk (step.ts, live.ts), for the copy that looks ahead (marks.ts) and for the way-finder (way.ts).
import type { Live } from './live';
import type { GameEvent } from '../contract';
import { BODY, SNAIL, STEP } from './tuning';

type Emit = (e: GameEvent) => void;

/** A snail. When his toes are at its mark it comes up from behind, and from then on it goes its own way, faster than his. `off`: 0..1, it is level with him, and then past. */
export function stepSnail(q: Live, front: number, emit: Emit): void {
  if (q.off === undefined) { if (q.away || q.x > front) return; q.off = 0; q.x = q.wasX = front - 2 * BODY.half - q.w - SNAIL.from; }
  q.x += SNAIL.speed * STEP; if (q.shy) q.shy = Math.max(0, q.shy - STEP);
  const was = q.off; q.off = Math.max(was, Math.min(1, (q.x + q.w / 2 - front + BODY.half + 0.7) / 2));
  if (q.off >= 0.3 && was < 0.3) emit({ type: 'thing', id: 'snail', what: 'level' });
}
/** He has hiccuped beside it. */
export function startled(q: Live, front: number): void { if (q.off !== undefined && Math.abs(q.x + q.w / 2 - front + BODY.half) < SNAIL.near) q.shy = SNAIL.shy; }
