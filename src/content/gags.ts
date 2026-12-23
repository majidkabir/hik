// The twelve ways to miss a front door. The poses are drawn from the phase; this is what changes for Hik himself.
import type { GagId } from '../contract';
import type { TextKey } from './strings';

/** over: across the roof. through: in at the front, out at the back. under: his feet stay on the ground. */
export interface Gag { path: 'over' | 'through' | 'under'; measured: TextKey }

export const GAGS: Record<GagId, Gag> = {
  overRoof: { path: 'over', measured: 'fromDoor' },
  spoon: { path: 'over', measured: 'fromDoor' },
  turnsRound: { path: 'over', measured: 'fromDoor' },
  doormat: { path: 'under', measured: 'fromDoor' },
  straightThrough: { path: 'through', measured: 'fromBed' },
  withThePost: { path: 'over', measured: 'fromDoor' },
  houseHasIt: { path: 'under', measured: 'fromDoor' },
  otherSide: { path: 'under', measured: 'fromTree' },
  birdBox: { path: 'over', measured: 'fromBird' },
  highDoor: { path: 'over', measured: 'fromDoor' },
  goodEvening: { path: 'over', measured: 'fromDoor' },
  lace: { path: 'over', measured: 'fromDoor' },
};
