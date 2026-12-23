// Switches in the address, for testing: ?seed=7 ?dist=390 ?place=4 ?trick=lean ?debug=1 (hit boxes) ?bot=1 (plays by itself)
// ?fps=1 (how long frames take)
import type { TrickId } from '../contract';
import { HOUSE, PLACE_ENDS, TRICK } from '../core/tuning';

export interface TestOptions { seed?: number; dist?: number; trick?: TrickId; boxes: boolean; fps: boolean; bot: boolean; skipFirst: boolean; leavesNoTrace: boolean }

export function testOptions(q: URLSearchParams): TestOptions {
  const number = (key: string): number | undefined => { const v = q.get(key); return v !== null && Number.isFinite(+v) ? +v : undefined; };
  const place = number('place'), trick = q.get('trick'), known = trick !== null && trick in TRICK.first;
  const dist = number('dist') ?? (place && place > 1 && PLACE_ENDS[place - 2] ? PLACE_ENDS[place - 2]! + HOUSE.landing : undefined);
  const boxes = q.get('debug') === '1', bot = q.get('bot') === '1';
  return {
    seed: number('seed'), dist, trick: known ? trick as TrickId : undefined,
    boxes, bot, fps: q.get('fps') === '1', leavesNoTrace: boxes || bot || known || dist !== undefined, skipFirst: dist !== undefined || known || q.get('first') === '0',
  };
}
