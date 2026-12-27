// Night 3, the other way: from 1000 to 1500 m the whole street is walked from right to left (docs/STORY.md 5). The street itself knows nothing about it, and no rule asks:
// this only reads a finished GameView, and says how the page lies in it. Whatever is placed by where it is on the screen asks here too: the drawing, the buttons after a fall, the sound.
import type { GameView, TonightId } from '../contract';
import { clamp, smooth } from './physics';
import { HOUSE, NIGHT, OTHERWAY } from './tuning';

/** 1: he walks to the right, as always. -1: to the left. */
export type Side = 1 | -1;
export interface Way {
  side: Side;            // how the page lies now, for whoever has to put something on it
  page: number;          // the same while it is being turned over: 1..-1, and 0 is its edge
  him: number;           // and he, who is always a little ahead of the page
  home?: number;         // and she, who has not noticed: only around the door where it happens
  turning: boolean;
}
/** The night that x is in, counted from 1. */
export const nightAt = (x: number): number => Math.floor(Math.max(0, x) / NIGHT) + 1;
/** On the evening he turned round everything is the other way already, and so this night is the right way. */
export const sideAt = (x: number, tonight?: TonightId): Side => ((nightAt(x) === OTHERWAY.night) !== (tonight === 'turned') ? -1 : 1);

/**
 * The page is turned over on his way past the house, at the door where night 3 begins and at the one where it ends: 1.2 seconds in the air, in which the thumb has nothing to do and nothing is in the way.
 * First he turns round, then the page does, and it lies flat before his feet are down. She goes on looking the old way until a moment later. `calm`, or stopped in the middle: a plain cut.
 */
export function wayOf(v: Pick<GameView, 'hik' | 'house' | 'tonight' | 'paused'>, calm = false): Way {
  const { hik: h, house, tonight } = v, here = sideAt(h.x, tonight), flat: Way = { side: here, page: here, him: here, turning: false };
  if (!house || (house.phase !== 'turn' && house.phase !== 'tag')) return flat;
  const was = sideAt(house.x - 0.01, tonight), then = sideAt(house.x, tonight); if (was === then) return flat;
  const over = (from: number, to: number, at: number): number => was * Math.cos(Math.PI * smooth((at - from) / (to - from)));
  const since = house.phase === 'turn' ? house.p * HOUSE.turn : HOUSE.turn + house.p * (HOUSE.gag - HOUSE.turn), cut = calm || v.paused !== undefined;
  const home = cut ? (since < OTHERWAY.sees[1] ? was : then) : over(...OTHERWAY.sees, since);
  if (h.mode !== 'visit') return { ...flat, home };
  const p = clamp(h.airT), page = over(...OTHERWAY.page, p), side: Side = page * was > 0 ? was : then;
  if (cut) return { side, page: side, him: side, home, turning: false };
  return { side, page, him: over(...OTHERWAY.him, p), home, turning: p > OTHERWAY.him[0] && p < OTHERWAY.page[1] };
}
