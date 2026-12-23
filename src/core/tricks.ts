// Section 3: where the world is drunk, and in which way.
import type { ObstacleId, TrickId } from '../contract';
import type { Spot } from './physics';
import { between, pickOne, type Random } from './random';
import type { Zone } from './things';
import { POOL, TRICK, type Pick } from './tuning';

/** Things the artist can write instead of draw. */
export const WORDS: readonly Pick[] = ['bin', 'lamp', 'kerb', 'washing', 'hammock'];
/** Things that can be there twice. Two copies of anything wider would be one thing, and a hole has no shadow. */
const DOUBLES: readonly Pick[] = ['kerb', 'bin', 'lamp', 'cone', 'barrier', 'crossout', 'jogger'];

const singles = (list: readonly Pick[]): ObstacleId[] => list.filter((p): p is ObstacleId => !p.includes('+'));
/** What may stand in a zone. Without tricks it is simply what the place is made of. */
export function poolFor(spot: Spot, ids: readonly TrickId[]): Pick[] {
  let pool: Pick[] = POOL[spot.place];
  if (ids.includes('words')) pool = singles(pool).filter(p => WORDS.includes(p));
  if (ids.includes('oneEye')) pool = pool.filter(p => DOUBLES.includes(p));
  if (ids.includes('catching')) pool = ['cone', 'cone', 'cone', ...singles(pool)];
  return pool;
}
const possible = (spot: Spot, ids: readonly TrickId[]): boolean => new Set(poolFor(spot, ids)).size > 1;

/** First night: one new trick in each place at its own distance, and sometimes an old one after it. Later: anything. Never before `earliest`. */
export function planZones(spot: Spot, earliest: number, r: Random, only?: TrickId): Zone[] {
  const zones: Zone[] = [], known = (Object.keys(TRICK.first) as TrickId[]).filter(id => only ? id === only : TRICK.first[id] < spot.from);
  const add = (ids: TrickId[], at: number): void => { const from = Math.max(at, earliest); zones.push({ ids, from, to: from + between(r, ...TRICK.length) }); };
  if (spot.night === 1 && !only) {
    const fresh = (Object.keys(TRICK.first) as TrickId[]).filter(id => TRICK.first[id] >= spot.from && TRICK.first[id] < spot.door);
    for (const id of fresh) add([id], TRICK.first[id]);
    const again = known.filter(id => id !== 'dejaVu' && possible(spot, [id]));
    if (fresh.length === 1 && again.length && r() < TRICK.againChance) add([pickOne(r, again)], spot.from + TRICK.slots[1]);
    return zones;
  }
  const alone = known.map(id => [id]).filter(ids => possible(spot, ids)), pairs = only ? [] : TRICK.pairs.filter(ids => possible(spot, ids));
  let last = '';
  for (const [slot, at] of TRICK.slots.entries()) {
    const from = spot.from + at;
    if (from + TRICK.length[1] > spot.door || (!only && r() > TRICK.chance)) continue;
    const choice = (pairs.length && r() < TRICK.pairChance ? pairs : alone).filter(ids => (only || !ids.includes(last as TrickId)) && !(slot > 0 && ids.includes('dejaVu')));
    if (!choice.length) continue;
    const ids = pickOne(r, choice);
    add(ids, from); last = ids[0]!;
  }
  return zones;
}
