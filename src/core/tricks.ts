// Section 3: where the world is drunk, and in which way.
import type { ObstacleId, TrickId } from '../contract';
import type { Spot } from './physics';
import { between, pickOne, type Random } from './random';
import type { Zone } from './things';
import { GAP, POOL, TRICK, type Pick } from './tuning';

/** Things the artist can write instead of draw. */
export const WORDS: readonly Pick[] = ['bin', 'lamp', 'kerb', 'washing', 'hammock'];
/** Things that can be there twice. Two copies of anything wider would be one thing, and a hole has no shadow. */
const DOUBLES: readonly Pick[] = ['kerb', 'bin', 'lamp', 'cone', 'barrier', 'crossout', 'jogger'];

const singles = (list: readonly Pick[]): ObstacleId[] => list.filter((p): p is ObstacleId => !p.includes('+') && p !== 'row');
/** What may stand in a zone. Without tricks it is simply what the place is made of. */
export function poolFor(spot: Spot, ids: readonly TrickId[], more: Partial<Record<ObstacleId, number>> = {}): Pick[] {
  let pool: Pick[] = [...POOL[spot.place]];
  for (const [id, n] of Object.entries(more) as [ObstacleId, number][]) pool.push(...Array<Pick>(n - (pool.includes(id) ? 1 : 0)).fill(id)); // tonight there is more of it, everywhere
  if (ids.includes('words')) pool = singles(pool).filter(p => WORDS.includes(p));
  if (ids.includes('oneEye')) pool = pool.filter(p => DOUBLES.includes(p));
  if (ids.includes('catching')) pool = ['cone', 'cone', 'cone', ...pool];
  return pool;
}
const possible = (spot: Spot, ids: readonly TrickId[], more?: Partial<Record<ObstacleId, number>>): boolean => new Set(poolFor(spot, ids, more)).size > 1;

/** First night: one new trick in each place at its own distance, and sometimes an old one after it. From the second night, or once he knows the way (`later`): anything. Never before `earliest`. */
export function planZones(spot: Spot, earliest: number, r: Random, only?: TrickId, later = false, more?: Partial<Record<ObstacleId, number>>): Zone[] {
  const zones: Zone[] = [], known = (Object.keys(TRICK.first) as TrickId[]).filter(id => only ? id === only : later || TRICK.first[id] < spot.from);
  const add = (ids: TrickId[], at: number, room = Infinity): void => { const from = Math.max(at, earliest); zones.push({ ids, from, to: from + Math.min(room, between(r, ...TRICK.length)) }); };
  if (spot.night === 1 && !only && !later) {
    const fresh = (Object.keys(TRICK.first) as TrickId[]).filter(id => TRICK.first[id] >= spot.from && TRICK.first[id] < spot.door);
    for (const id of fresh) add([id], TRICK.first[id]);
    const again = known.filter(id => id !== 'dejaVu' && possible(spot, [id]));
    if (fresh.length === 1 && again.length && r() < TRICK.againChance) add([pickOne(r, again)], spot.from + TRICK.slots[1]);
    return zones;
  }
  const alone = known.map(id => [id]).filter(ids => possible(spot, ids, more)), pairs = only || spot.night === 1 ? [] : TRICK.pairs.filter(ids => possible(spot, ids, more));
  let last = '';
  for (const [slot, at] of (later ? TRICK.slotsLater : TRICK.slots).entries()) {
    const from = spot.from + at, room = later ? spot.door - GAP.beforeDoor - from : Infinity;
    if (later ? room < TRICK.length[0] : from + TRICK.length[1] > spot.door) continue;
    if (!only && r() > TRICK.chance) continue;
    const choice = (pairs.length && r() < TRICK.pairChance ? pairs : alone).filter(ids => (only || !ids.includes(last as TrickId)) && !(slot > 0 && ids.includes('dejaVu')));
    if (!choice.length) continue;
    const ids = pickOne(r, choice.flatMap(ids => (ids.includes('dejaVu') ? [ids] : [ids, ids]))); // three times the same is funny once an evening
    add(ids, from, room); last = ids[0]!;
  }
  return zones;
}
