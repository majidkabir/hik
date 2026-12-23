import type { TrickId } from '../contract';
import { groundAt, leanAt } from './pace';
import { spotAt } from './physics';
import { between, createRandom } from './random';
import { buildStretch, speedOn, type Stretch } from './stretch';
import type { Zone } from './things';
import { BOO, HOUSE } from './tuning';

/** The endless street. Stretches are made one after the other when they are first needed. */
export interface Street {
  at(x: number): Stretch;           // the stretch between two doors that x is in
  speed(x: number): number;
  lean(x: number): number;
  ground(x: number): number;
}

export function createStreet(seed: number, firstRun: boolean, trick?: TrickId): Street {
  const r = createRandom(seed), made: Stretch[] = [];
  let nextBoo = BOO.from + between(r, 0, BOO.first);
  function at(x: number): Stretch {
    let last = made[made.length - 1];
    while (!last || x >= last.door) {
      const from = last ? last.door : 0;
      last = buildStretch(spotAt(from), last ? from + HOUSE.landing : 0, createRandom(Math.floor(r() * 2 ** 31)), { firstRun, nextBoo, trick });
      made.push(last);
      const boo = last.treats.find(t => t.id === 'boo');
      if (boo) nextBoo = boo.x + between(r, ...BOO.every);
    }
    return made.find(s => x < s.door)!;
  }
  const zones = (x: number): Zone[] => at(x).zones;
  return {
    at,
    speed: x => speedOn(zones(x))(x),
    lean: x => leanAt(zones(x), x),
    ground: x => groundAt(zones(x), x),
  };
}
