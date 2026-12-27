// Switches in the address, for testing: ?seed=7 ?dist=390 ?place=4 ?trick=lean ?debug=1 (hit boxes) ?bot=1 (plays by itself)
// ?fps=1 (how long frames take) ?night=snow (what kind of evening it is) ?rare=horse
// ?home=1 ("Just you" is on the list, and her door is near) ?home=2 (he has been home) ?wish=milk (that one is first on the list)
// ?far=mattress, mattress.flop (version 1.5: one of the further things, alone, again and again; src/app/farhand.ts)
// ?nearly=belly, waltz, look, duckling, ear (again and again), belly.2 (always that drawing), down (into the hole)
import type { RareId, TonightId, TrickId } from '../contract';
import { isTonight } from '../content/tonight';
import { isWish, WISHES } from '../content/wishes';
import type { Progress } from '../core/run';
import { refill } from '../core/wishes';
import { HOUSE, PLACE_ENDS, RARE, TRICK, WISH } from '../core/tuning';

export interface TestOptions { seed?: number; dist?: number; trick?: TrickId; tonight?: TonightId; rare?: RareId; nearly?: string; far?: string; boxes: boolean; fps: boolean; bot: boolean; skipFirst: boolean; leavesNoTrace: boolean; prepare?(p: Progress): void }

export function testOptions(q: URLSearchParams): TestOptions {
  const number = (key: string): number | undefined => { const v = q.get(key); return v !== null && Number.isFinite(+v) ? +v : undefined; };
  const place = number('place'), trick = q.get('trick'), known = trick !== null && Object.hasOwn(TRICK.first, trick);
  const home = number('home'), wish = q.get('wish'), prepared = !!home || isWish(wish);
  const far = q.get('far') ?? undefined;
  const nearly = q.get('nearly') ?? undefined, dist = number('dist') ?? (far ? 800 : undefined) ?? (nearly && !place ? PLACE_ENDS[0]! + HOUSE.landing : undefined) ?? (home ? PLACE_ENDS[0]! - 18 : undefined) ?? (place && place > 1 && PLACE_ENDS[place - 2] ? PLACE_ENDS[place - 2]! + HOUSE.landing : undefined);
  const night = q.get('night'), tonight = isTonight(night) ? night : undefined;
  const seldom = q.get('rare'), rare = seldom !== null && Object.hasOwn(RARE.chance, seldom) ? seldom as RareId : undefined;
  const boxes = q.get('debug') === '1', bot = q.get('bot') === '1';
  return {
    seed: number('seed'), dist, trick: known ? trick as TrickId : undefined, tonight, rare,
    prepare: prepared ? p => prepare(p, home, wish) : undefined,
    boxes, bot, fps: q.get('fps') === '1', leavesNoTrace: boxes || bot || known || !!tonight || !!rare || !!nearly || prepared || dist !== undefined, nearly, far, skipFirst: !!nearly || dist !== undefined || prepared || known || !!tonight || !!rare || q.get('first') === '0',
  };
}

/** Makes him somebody who has done nearly everything for her, or puts one wish first. */
function prepare(p: Progress, home: number | undefined, wish: unknown): void {
  p.firstDone = true;
  if (home) { p.wishes = WISHES.slice(0, WISH.enough).map(w => w.id); p.home = home - 1; p.list = []; }
  if (isWish(wish)) { p.wishes = p.wishes.filter(id => id !== wish); p.list = [[wish, 0]]; }
  refill(p, true);
}
