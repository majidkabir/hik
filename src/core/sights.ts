// Section 14: small things that go on behind the garden wall. They are not in the way, and each answers his hiccup once.
import type { SightId, SightView } from '../contract';
import { camera } from './camera';
import { between, pickOne } from './random';
import type { Run, Session } from './run';
import { SIGHTS, STEP } from './tuning';

export interface Sight extends SightView { shown: boolean }
export const SIGHT_IDS: readonly SightId[] = ['cat', 'twins', 'pianist', 'photo', 'bath', 'aerial', 'goldfish', 'portrait', 'chess', 'balcony', 'plant', 'clock', 'snail', 'baby', 'duck', 'tuba', 'ladder', 'curtain', 'lovers', 'post', 'moonlight', 'knitting', 'statue', 'housePhoto'];

export function stepSights(run: Run, s: Session): void {
  const { left } = camera(run), { x } = run.body;
  for (const q of run.sights) {
    q.t += STEP;
    if (q.hic !== undefined) q.hic += STEP;
    if (!q.shown && left - q.x >= SIGHTS.seen) { q.shown = true; s.emit({ type: 'sight', id: q.id }); }
  }
  run.sights = run.sights.filter(q => left - q.x < SIGHTS.gone);
  if (run.t < run.sightAt || run.first || run.visit || run.body.cured > 0 || run.rare || run.street.at(x).door - x < SIGHTS.beforeDoor) return;
  const { seen } = s.progress, id = pickOne(s.random, SIGHT_IDS.filter(q => !seen.includes(q)));
  s.progress.seen = [...seen, id].slice(-SIGHTS.apart);
  run.sights.push({ id, x: left, t: 0, shown: false });
  run.sightAt = run.t + between(s.random, ...SIGHTS.every);
}
/** He hiccups, and whoever is in the middle of something answers. */
export function answer(run: Run, s: Session): void {
  const { left } = camera(run);
  for (const q of run.sights) if (q.hic === undefined && left - q.x >= SIGHTS.hears[0] && left - q.x <= SIGHTS.hears[1]) { q.hic = 0; s.emit({ type: 'sightHic', id: q.id }); }
}
