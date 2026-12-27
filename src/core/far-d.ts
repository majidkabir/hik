// Band C, from 1760 m (things 39 to 45): what each of them does to him. What is solid, and when, is in live.ts and way.ts like everything else's.
import type { PhotoId } from '../contract';
import { wake, type Live } from './live';
import { clamp, lerp, ownEvery, smooth } from './physics';
import type { Run, Session } from './run';
import { did, note } from './step';
import { untilOwn, type Body } from './body';
import { ASIDE, BLOWER, BODY, DUCKLING, HIC, LAMP, PHOTO, SIZE, STAIRS, STEP } from './tuning';
import { gateOf } from './visit';
import { gusts, pacesOf, paceAt, type Blow, type Stood } from './band-h';

/** The wind of a leaf blower: what is left of a hiccup that comes out at x. */
export const windAt = (live: readonly Live[], x: number): number | undefined => live.flatMap(q => (q.id === 'wind' && !q.away ? gusts(q) : [])).find(([a, b]) => x >= a && x < b)?.[2] ?? (live.some(q => q.id === 'blower' && !q.away && x >= q.x && x < q.x + BLOWER.reach) ? BLOWER.part : undefined);
/** Where there is wind, for whoever reckons ahead. */
export const windsOf = (things: readonly Stood[]): Blow[] => things.filter(q => !q.away).flatMap(q => (q.id === 'blower' ? [[q.x, q.x + BLOWER.reach, BLOWER.part]] : q.id === 'wind' ? gusts(q) : []));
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
/** Band C: the stairs that he is on, if he is on any. From above, too: they are nothing to jump over. */
export const stairsAt = (live: readonly Live[], x: number): Live | undefined => live.find(q => q.id === 'stairs' && !q.away && x >= q.x && x < q.x + q.w);
/** How much of his pace is left to him on them. */
export const climbing = (live: readonly Live[], x: number): number => (stairsAt(live, x) ? STAIRS.pace : paceAt(live, x));
/** For as long as he is on them nothing comes out of him that is a real hiccup. Before his own step, for the walk and for the copy of him that looks ahead. */
export function hushed(live: readonly Live[], b: Body): void { if (!stairsAt(live, b.x)) return; if (!b.yawn) { b.hold = 0; b.waiting = 0; b.afters = 0; b.echo = undefined; } b.yawn = STEP * 1.6; }
/** Where he is slower, for whoever reckons ahead. */
export const slowsOf = (things: readonly (Stood & { w: number })[]): Blow[] => [...things.filter(q => q.id === 'stairs' && !q.away).map(q => [q.x, q.x + q.w, STAIRS.pace] as const), ...pacesOf(things)];
/** How high the stairs are under him: from step to step on his feet, and a slope in the air. */
export function stairsUnder(live: readonly Live[], x: number, flying: boolean): number {
  const q = live.find(o => o.id === 'stairs' && !o.away && x >= o.x - STAIRS.tread && x < o.x + o.w + STAIRS.tread); if (!q) return 0;
  const n = STAIRS.steps, d = (x - q.x) / STAIRS.tread, top = (i: number): number => (i < 0 || i >= 2 * n ? 0 : i < n ? i + 1 : 2 * n - i);
  if (flying) return STAIRS.riser * clamp(Math.min(d + 1, 2 * n + 1 - d), 0, n);
  const i = Math.floor(d); return STAIRS.riser * lerp(top(i - 1), top(i), smooth((d - i) / 0.45)); // his foot is up before the rest of him
}
/** The stairs: six beats, a note for each tap in its own beat, and a stubbed toe for a beat without one. */
export function stepStairs(run: Run, s: Session): void {
  const b = run.body, q = stairsAt(run.live, b.x), was = run.stairs;
  if (q && was?.q !== q) { run.stairs = { q, played: [], taps: b.taps ?? 0, beat: 0, t: 9 }; did(run, s, q, 'foot'); }
  const c = run.stairs;
  if (!c) return;
  c.t += STEP;
  const beat = q ? Math.floor((b.x - c.q.x) / (c.q.w / STAIRS.beats)) : STAIRS.beats, tapped = (b.taps ?? 0) > c.taps; c.taps = b.taps ?? 0;
  if (beat !== c.beat) { if (!c.played.includes(c.beat) && !b.flying) { run.stumble = STEP; s.emit({ type: 'thing', id: 'stairs', what: 'stub' }); } c.beat = beat; }
  if (q && tapped && !b.flying) { c.t = 0; if (!c.played.includes(beat)) { c.played.push(beat); s.emit({ type: 'thing', id: 'stairs', what: `note${beat}` }); } }
  if (run.blame?.id === 'stairs') run.blame.t = run.t;
  if (q) return;
  const all = c.played.length === STAIRS.beats; if (all) { b.clock = -ownEvery(b.x); s.emit({ type: 'thing', id: 'stairs', what: 'all' }); }
  run.stairs = undefined; if (!c.q.kinder) note(run, 'stairs');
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
