// Band I (4000 to 4950 m, things-100.md 81 to 90): what the things there do to him, for the walk (step.ts) and, where it matters for the x and the o, for the copy of him that looks ahead (marks.ts).
import type { ObstacleView } from '../contract';
import type { Live } from './live';
import { clamp, lerp, smooth } from './physics';
import type { Run, Session } from './run';
import { did, note } from './step';
import { BODY, MUSICIAN, SCARECROW, STEP } from './tuning';

/** The scarecrow. He comes by, and somebody lifts a hat to the other one. */
function greeted(run: Run, s: Session, q: Live): void {
  if (q.caught !== undefined) { q.caught += STEP; return; }
  if (q.away || q.x - run.body.x - BODY.half > SCARECROW.sees) return;
  q.caught = 0; did(run, s, q, 'greet');
}
/** The street musician. Hik comes past, and he falls in behind him; nobody asked him. */
function fallsIn(run: Run, s: Session, q: Live): void {
  if (q.away || q.gone || run.busker) return;
  const ahead = q.x - run.body.x - BODY.half; q.act = clamp((MUSICIAN.ready - ahead) / 1.5);
  if (q.act > 0 && q.caught === undefined) { q.caught = 0; s.emit({ type: 'thing', id: q.id, what: 'breath' }); }
  if (run.body.x < q.x + q.w + 0.2) return;
  q.gone = true; run.busker = { t: 0, x: q.x }; did(run, s, q, 'joins'); note(run, q.id);
}
/** Where he is, metres to his back edge: from his case to his place behind Hik, and there he stays. */
const buskerAt = (run: Run, x: number): number => { const { t, x: from } = run.busker!; return lerp(Math.min(from, x - MUSICIAN.behind), x - MUSICIAN.behind, smooth(t / MUSICIAN.up)); };
/** He walks behind him. */
export function buskerView(run: Run, x: number): ObstacleView[] {
  const p = run.busker; if (!p) return [];
  return [{ key: 8e8, id: 'musician', x: buskerAt(run, x), w: 0.9, lo: 0, hi: 1.85, t: p.t, act: 0, busker: { on: true, ready: 1, beat: run.stride / Math.PI, glad: run.body.sinceHic < MUSICIAN.glad ? Math.sin(Math.PI * run.body.sinceHic / MUSICIAN.glad) : 0, stop: p.stop === undefined ? 0 : clamp(p.stop / MUSICIAN.stops) } }];
}
/** One step of all of them. */
export function stepFarI(run: Run, s: Session): void {
  if (run.busker) run.busker.t += STEP;
  for (const q of run.live) {
    if (q.id === 'musician') fallsIn(run, s, q);
    if (q.id === 'scarecrow') { greeted(run, s, q); if (q.passed) note(run, q.id); }
  }
}
/** What the picture needs to know about them. */
export function farIView(q: Live): Partial<ObstacleView> {
  if (q.id === 'musician') return { busker: { on: false, ready: q.act } };
  if (q.id === 'scarecrow') return { greet: q.caught === undefined ? undefined : clamp(Math.min(q.caught / 0.35, (SCARECROW.greets - q.caught) / 0.3)) };
  return {};
}
