// Band C, from 1760 m (things 39 to 45): what each of them does to him. What is solid, and when, is in live.ts and way.ts like everything else's.
import type { PhotoId } from '../contract';
import { wake, type Live } from './live';
import { clamp } from './physics';
import type { Run, Session } from './run';
import { did, note } from './step';
import { untilOwn } from './body';
import { ASIDE, BLOWER, BODY, DUCKLING, HIC, LAMP, PHOTO, SIZE, STEP } from './tuning';
import { gateOf } from './visit';

/** The wind of a leaf blower: what is left of a hiccup that comes out at x. */
export const windAt = (live: readonly Live[], x: number): number | undefined => (live.some(q => q.id === 'blower' && !q.away && x >= q.x && x < q.x + BLOWER.reach) ? BLOWER.part : undefined);
/** Where there is wind, for whoever reckons ahead. */
export const windsOf = (things: readonly { id: string; x: number; away?: boolean }[]): [number, number][] => things.filter(q => q.id === 'blower' && !q.away).map(q => [q.x, q.x + BLOWER.reach]);
/** The leaf blower: he is in its wind, or out of it again. */
export function stepWind(run: Run, s: Session): void {
  const b = run.body;
  b.wind = windAt(run.live, b.x);
  for (const q of run.live) if (q.id === 'blower' && !q.away) {
    if (b.wind && !q.act && b.x >= q.x && b.x < q.x + BLOWER.reach) { q.act = 1; did(run, s, q, 'blow'); }
    if (q.act && b.x < q.x + BLOWER.reach && run.blame?.id === q.id) run.blame.t = run.t;
    if (q.act && q.off === undefined && b.x >= q.x + BLOWER.reach) { q.off = 0; s.emit({ type: 'thing', id: q.id, what: 'over' }); if (!q.kinder) note(run, q.id); }
  }
}
/** A lost duckling. He comes to it and it is on his hat; its mother stands 80 m on, and has it back. It costs nothing, and she has a word about it that nobody understands. */
export function stepDuckling(run: Run, s: Session): void {
  const b = run.body, front = b.x + BODY.half, d = run.duckling;
  for (const q of run.live) if (q.id === 'duckling' && !d && !q.harmless && !q.away && front > q.x && b.x - BODY.half < q.x + q.w && b.y < q.hi && !(run.visit && !run.visit.landed)) {
    q.harmless = true; q.gone = true; run.duckling = { from: b.x, t: 0 }; did(run, s, q, 'up');
    return;
  }
  if (!d) return;
  d.t += STEP; if (d.t > DUCKLING.says) note(run, 'duckling');
  if (run.blame?.id === 'duckling') run.blame.t = run.t; // for as long as it is up there, it was steering
  for (const q of run.live) {
    if (q.id === 'ducks' && q.x - front < ASIDE.ahead) q.away = true; // family
    if (q.id === 'lamp' && !q.word && !q.away) { const bend = clamp((LAMP.bendFrom + DUCKLING.sooner - q.x + front) / (LAMP.bendFrom - LAMP.bentAt)); if (bend > 0 && q.act === 0) s.emit({ type: 'lampBend' }); q.act = Math.max(q.act, bend); }
  }
  const m = d.mother;
  if (!m) {
    const x = b.x + DUCKLING.ahead, near = (q: Live): boolean => x < q.x + q.w + DUCKLING.clear && x + 1 > q.x - DUCKLING.clear;
    if (b.x - d.from < DUCKLING.metres - DUCKLING.ahead || run.visit || x > gateOf(run.street.at(b.x).door) - 2 || run.live.some(near)) return;
    d.mother = wake({ key: 850000 + Math.round(x), id: 'duckling', x, ...SIZE.duckling }); d.mother.mother = d.mother.harmless = true; run.live.push(d.mother);
  } else if (front > m.x - DUCKLING.runs) { m.caught = 0; run.duckling = undefined; s.emit({ type: 'thing', id: 'duckling', what: 'home' }); }
}

/** The pose he is in, as a street photographer would file it. What is seldom comes first. */
export function poseNow(run: Run): PhotoId {
  const b = run.body;
  if (b.flying && b.slipped) return 'slipped';
  if (run.hats) return 'cones';
  if (run.hat || run.posted) return 'bare';
  if (b.flying) return b.y >= PHOTO.high ? 'high' : Math.abs(b.vy) < PHOTO.still && b.y >= PHOTO.low / 2 ? 'top' : b.vy > 0 ? 'up' : 'down';
  if (b.holding) return b.hold >= HIC.full ? 'shaking' : 'knees';
  if (b.sinceLand < PHOTO.landed) return 'landed';
  return b.water <= 0 && b.cured <= 0 && untilOwn(b) - b.clock < HIC.feels ? 'feels' : 'walk';
}
/** The street photographer: the flash. The picture is kept for the fridge; he is in nobody's way. */
export function snaps(run: Run, s: Session): void {
  for (const q of run.live) if (q.id === 'photo' && q.caught !== undefined && q.at === undefined && q.caught >= 3 * PHOTO.count) {
    q.at = 0; const pose = poseNow(run), had = s.progress.photos ?? [];
    did(run, s, q, 'flash');
    if (run.touched && !had.includes(pose)) { s.progress.photos = [...had, pose]; s.emit({ type: 'thing', id: 'photo', what: 'new' }); }
    if (!q.kinder) note(run, q.id);
  }
}
