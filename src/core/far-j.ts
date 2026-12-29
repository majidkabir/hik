// Band J (from 5100 m, things-100.md 91 to 100): for whoever gets that far. What stands in the way is hopped or ducked by the old rules (SIZE); here is only what the things do themselves.
import type { ObstacleView } from '../contract';
import type { Live } from './live';
import { clamp, smooth } from './physics';
import { did, note } from './step';
import type { Run, Session } from './run';
import { BODY, ERASER, JOGGERWALKS, PREBEN, STEP, SUITCASE } from './tuning';

/** The eraser comes from behind, rubs its way up to his heels, and has to give up. It moves with him, so there is nothing to get past. */
const behind = (t: number): number => { const { comes, stays, near, far } = ERASER; return near + (far - near) * (t < comes ? 1 - smooth(t / comes) : smooth((t - comes - stays) / comes)); };
function rubs(run: Run, s: Session, q: Live): void {
  if (q.caught === undefined) { if (q.away || q.x > run.body.x) return; q.caught = 0; did(run, s, q, 'rubs'); }
  if (q.caught > ERASER.comes * 2 + ERASER.stays) { if (!q.off) { q.off = 1; note(run, q.id); } return; }
  if (run.fallen) return;
  q.caught += STEP; q.x = run.body.x - behind(q.caught) - q.w;
}
/** Somebody comes the other way, on the houses' side, and is not in it. */
function comesBy(run: Run, s: Session, q: Live, how: { sees: number; speed: number }, what: string): void {
  const ahead = q.x - run.body.x - BODY.half; if (q.away || (q.caught === undefined && ahead > how.sees)) return;
  if (q.caught === undefined) q.caught = 0;
  q.caught += STEP; q.x -= how.speed * STEP;
  if (!q.off && ahead < 2) { q.off = 1; did(run, s, q, what); note(run, q.id); }
}
/** One step of all of them. */
export function stepFarJ(run: Run, s: Session): void {
  for (const q of run.live) {
    if (q.id === 'eraser') rubs(run, s, q);
    if (q.id === 'joggerwalks') comesBy(run, s, q, JOGGERWALKS, 'morning');
    if (q.id === 'house') comesBy(run, s, q, SUITCASE, 'passes');
    if (q.id === 'preben' && !q.caught && q.x - run.body.x < PREBEN.hears) { q.caught = STEP; s.emit({ type: 'thing', id: q.id, what: 'hm' }); }
    if (q.id === 'hand' && !q.caught && q.x - run.body.x < 7) { q.caught = STEP; s.emit({ type: 'thing', id: q.id, what: 'draws' }); }
  }
}
/** What the picture needs to know about them. to: metres from him to its front edge; over: he is over it, or under it, 0..1. */
export function farJView(q: Live, x: number): Partial<ObstacleView> {
  const to = q.x - x, over = clamp(1 - Math.abs(to + q.w / 2) / (q.w / 2 + 0.7));
  switch (q.id) {
    case 'statue': case 'lampsabed': case 'moon': case 'desk': case 'everything': return { far: { over } };
    case 'hand': return { far: { over, done: clamp((6.5 - to) / 4.3), away: clamp((2 - to) / 1.2) } };
    case 'preben': return { far: { over, hm: clamp((PREBEN.hears - to) / 1.5), turn: clamp(0.5 - (to + q.w / 2) / 4.6) } };
    case 'eraser': return q.caught === undefined ? { far: { over: 0, hidden: true } } : { far: { over: clamp(1 - (behind(q.caught) - ERASER.near) / 1.2) } };
    case 'joggerwalks': return { far: { over: clamp(1 - Math.abs(to - 0.6) / 1.6) } };
    case 'house': return { far: { over: 0, pass: clamp((2.5 - to) / 6), away: clamp((-4 - to) / 2) } };
    default: return {};
  }
}
