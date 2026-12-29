import { exp } from './exact';
import { HIC, NIGHT, PACE, PLACE_ENDS, STARTLE } from './tuning';
import type { PlaceId } from '../contract';

export const clamp = (v: number, a = 0, b = 1): number => (v < a ? a : v > b ? b : v);
export const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;
export const smooth = (t: number): number => { const v = clamp(t); return v * v * (3 - 2 * v); };

/** Walking speed on a level street. */
export const walkSpeed = (x: number): number => PACE.slow + PACE.gain * (1 - exp(-Math.max(0, x) / PACE.over)) + PACE.further * (1 - exp(-Math.max(0, x) / PACE.far));
/** Seconds from a landing to his own next hic. */
export const ownEvery = (x: number): number => Math.max(HIC.ownFast, HIC.own - (HIC.own - HIC.ownFast) * Math.max(0, x) / HIC.ownFastAt);
/** How high a hold of this many seconds throws him. */
export const hicHeight = (hold: number): number => hold >= HIC.bigFrom ? HIC.big : HIC.low + (HIC.high - HIC.low) * clamp((hold - HIC.tap) / (HIC.full - HIC.tap));
export const isBig = (height: number): boolean => height > HIC.high;
export const isLoud = (height: number): boolean => height >= STARTLE.height - 1e-6;
export const hicPower = (height: number): number => clamp((height - HIC.low) / (HIC.high - HIC.low));
export const upSpeed = (height: number, g = HIC.gravity): number => Math.sqrt(2 * g * height);
export const airTime = (height: number, g = HIC.gravity): number => Math.sqrt((8 * height) / g);
/** Height after t seconds of a hop, 0 when he is not in the air. */
export const hopY = (height: number, t: number): number => Math.max(0, t * (upSpeed(height) - HIC.gravity * t / 2));

export interface Spot { night: number; place: PlaceId; from: number; door: number }
const STORY: readonly PlaceId[] = [1, 2, 3, 4, 5];
/** Which night and place a distance belongs to. A door belongs to the place after it. Without `ends` and `order`: as the story tells it. */
export function spotAt(x: number, ends: readonly number[] = PLACE_ENDS, order: (night: number) => readonly PlaceId[] = () => STORY): Spot {
  const d = Math.max(0, x), n = Math.floor(d / NIGHT), i = ends.findIndex(e => d - n * NIGHT < e);
  return { night: n + 1, place: order(n)[i]!, from: n * NIGHT + (ends[i - 1] ?? 0), door: n * NIGHT + ends[i]! };
}
