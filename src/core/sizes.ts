import type { ObstacleId } from '../contract';
import type { Spot } from './physics';
import { BIN_ASLEEP, SIZE, UNDRAWN_WIDE, type Size } from './tuning';

/** Hit size of a thing here. Bins lie down after the first night; missing pavement is wider from place 4. */
export function sizeOf(id: ObstacleId, spot: Pick<Spot, 'night' | 'place'>): Size {
  if (id === 'bin' && spot.night > 1) return BIN_ASLEEP;
  if (id === 'undrawn' && spot.place >= UNDRAWN_WIDE.fromPlace) return { ...SIZE.undrawn, w: UNDRAWN_WIDE.w };
  return SIZE[id];
}
