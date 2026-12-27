// Band B, from 1370 m: the hungry letterbox. It is in nobody's way. The first of two eats his hat as he goes by, the second gives it back; between them his hat is in the post,
// and a cone that stands there does not know him (Thing.posted: the generator says so, and the way-finder knows it, so every street is proved as it will be played).
import { say, type Run, type Session } from './run';
import { LETTERBOX, STEP, TEXT } from './tuning';

/** Is his hat in the post? (And not yet back on his head.) */
export const bare = (run: Run): boolean => !!run.posted;

export function stepPost(run: Run, s: Session): void {
  const b = run.body, p = run.posted;
  for (const q of run.live) if (q.id === 'letterbox' && q.caught === undefined && !q.away && b.x >= q.x + q.w / 2) { // he is at it
    q.caught = 0; q.harmless = true;
    if (q.gives) { if (p && p.back === undefined) giveBack(run, s); else q.caught = undefined, q.passed = true, q.act = 0; continue; } // nothing has come for him
    if (p || !run.touched || run.hat || run.hats || (run.visit && !run.visit.landed)) { q.caught = undefined; q.passed = true; q.act = 0; continue; } // he has no hat of his own on: it shuts its mouth again
    run.posted = { t: 0 }; s.emit({ type: 'post', back: false });
  }
  if (!p) return;
  p.t += STEP;
  if (p.back === undefined) { if (p.t > LETTERBOX.lost || (run.visit && !run.visit.landed)) giveBack(run, s); return; } // the post finds him, and at his own gate he will need it
  p.back += STEP;
  if (p.back >= LETTERBOX.gives) run.posted = undefined;
}
function giveBack(run: Run, s: Session): void {
  run.posted!.back = 0; s.emit({ type: 'post', back: true });
  if (s.progress.met.includes('letterbox') && run.touched && !run.stamped && !run.fallen) { run.stamped = true; say(run, 'note', 'twice.letterbox', run.body.x + TEXT.ahead); }
}
