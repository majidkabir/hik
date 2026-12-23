import type { ObstacleId } from '../contract';
import type { Spot } from './physics';
import { BIN_ASLEEP, BIN_SITS, DUCKLINGS, SIZE, UNDRAWN_WIDE, type Size } from './tuning';

/** Hit size of a thing here, for somebody who walks this fast. Bins lie down after the first night; missing pavement is wider from place 4; the ducks bring only two of the children while he is slow. */
export function sizeOf(id: ObstacleId, spot: Pick<Spot, 'night' | 'place'>, speed = Infinity): Size {
  if (id === 'ducks' && speed < DUCKLINGS.below) return { ...SIZE.ducks, w: DUCKLINGS.w };
  if (id === 'bin' && spot.night > 1) return BIN_ASLEEP;
  if (id === 'undrawn' && spot.place >= UNDRAWN_WIDE.fromPlace) return { ...SIZE.undrawn, w: UNDRAWN_WIDE.w };
  return SIZE[id];
}
/** The same thing at its worst: a bin that has sat up. Gaps leave time for this. */
export function worstOf(id: ObstacleId, spot: Pick<Spot, 'night' | 'place'>, speed?: number): Size {
  const s = sizeOf(id, spot, speed);
  return s === BIN_ASLEEP ? { ...s, hi: BIN_SITS.high } : s;
}
