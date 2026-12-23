// Section 8: how a walk ends, and what he writes home about it.
import type { TrickId } from '../contract';
import { fly } from './body';
import { fallKind, type Live } from './live';
import { upSpeed } from './physics';
import { pickOne } from './random';
import { say, type Run, type Session } from './run';
import { FALL, HIC, SANDWICH, STEP } from './tuning';

/** Tricks that have an excuse of their own. */
const EXCUSED: readonly TrickId[] = ['oneEye', 'dejaVu', 'words', 'lean'];

/** The sandwich takes the fall. */
export function saveWithSandwich(run: Run, s: Session, q: Live): void {
  const b = run.body, up = upSpeed(SANDWICH.pop);
  run.sandwich = false; run.safe = SANDWICH.safe;
  q.harmless = true; q.plank = q.id === 'undrawn';
  fly(b, b.y, up, HIC.gravity, (up + Math.sqrt(up * up + 2 * HIC.gravity * b.y)) / HIC.gravity);
  s.emit({ type: 'sandwichUsed' });
  say(run, 'note', 'sandwichUsed', b.x + 1.2);
}

export function fall(run: Run, s: Session, q: Live): void {
  const { body, street } = run, { progress } = s, kind = fallKind(q), n = Math.max(0, Math.floor(body.x));
  run.fallen = { kind, by: q.id, t: 0, vy: Math.min(0, body.vy) };
  body.holding = false;
  s.emit({ type: 'fall', kind, by: q.id });
  run.texts = run.texts.filter(t => t.still === undefined);
  const excuse = chooseExcuse(run, s, q), x = body.x;
  if (!progress.excuses.includes(excuse)) progress.excuses.push(excuse);
  say(run, 'excuse', 'sorry', x); say(run, 'excuse', `fall.${excuse}`, x);
  say(run, 'score', 'score', x, { n });
  say(run, 'score', 'homeWas', x, { n: Math.max(1, Math.ceil(street.at(body.x).door - body.x)) });
  if (n > progress.best && progress.best > 0) say(run, 'score', 'newBest', x);
  else if (progress.best > 0) say(run, 'score', 'best', x, { n: progress.best });
  progress.best = Math.max(progress.best, n);
  progress.firstDone = true;
}

function chooseExcuse(run: Run, s: Session, q: Live): string {
  const seen = s.progress.excuses, x = run.body.x;
  const trick = run.street.at(x).zones.filter(z => x >= z.from && x <= z.to).flatMap(z => z.ids).find(id => EXCUSED.includes(id));
  const special = run.body.slipped ? 'slipped' : trick;
  if (special && (!seen.includes(special) || s.random() < FALL.excuseAgain)) return special;
  const lines = [`${q.id}.1`, `${q.id}.2`], fresh = lines.filter(id => !seen.includes(id));
  return pickOne(s.random, fresh.length ? fresh : lines);
}

/** After the freeze he comes down, or out of the picture. */
export function stepFallen(run: Run): void {
  const f = run.fallen!, b = run.body, floor = f.kind === 'out' ? -FALL.deep : 0;
  f.t += STEP;
  if (f.t < FALL.freeze || b.y <= floor) return;
  f.vy -= HIC.gravity * STEP;
  b.y = Math.max(floor, b.y + f.vy * STEP); b.vy = f.vy;
}
export const asleep = (run: Run): number => (run.fallen ? Math.max(0, run.fallen.t - FALL.lock - FALL.sleep) : 0);
