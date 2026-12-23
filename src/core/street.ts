import type { TrickId } from '../contract';
import { groundAt, leanAt } from './pace';
import { spotAt } from './physics';
import { between, createRandom } from './random';
import { buildStretch, speedOn, type Stretch } from './stretch';
import type { Zone } from './things';
import { BOO, HOUSE } from './tuning';

/** The endless street. It is made one stretch after the other. */
export interface Street {
  at(x: number): Stretch;           // the stretch between two doors that x is in
  /** Works a little on the stretch after the one x is in, so that no single step has to make all of it. */
  prepare(x: number): void;
  ready(x: number): boolean;        // is it there already?
  speed(x: number): number;
  lean(x: number): number;
  ground(x: number): number;
}
export interface StreetOptions { firstRun?: boolean; trick?: TrickId; again?: boolean } // again: a second go, which gets going sooner

export function createStreet(seed: number, o: StreetOptions = {}): Street {
  const r = createRandom(seed), made: Stretch[] = [];
  let nextBoo = BOO.from + between(r, 0, BOO.first), work: Generator<void, Stretch> | undefined;

  /** One thing further. True when a stretch is finished. */
  function build(): boolean {
    const last = made[made.length - 1], from = last ? last.door : 0;
    work ??= buildStretch(spotAt(from), last ? from + HOUSE.landing : 0, createRandom(Math.floor(r() * 2 ** 31)), { firstRun: false, ...o, nextBoo });
    const { done, value } = work.next();
    if (!done) return false;
    made.push(value); work = undefined;
    const boo = value.treats.find(t => t.id === 'boo');
    if (boo) nextBoo = boo.x + between(r, ...BOO.every);
    return true;
  }
  function at(x: number): Stretch {
    while (!made.length || x >= made[made.length - 1]!.door) build();
    return made.find(s => x < s.door)!;
  }
  const zones = (x: number): Zone[] => at(x).zones;
  return {
    at,
    prepare(x) { if (made.length && x >= made[made.length - 1]!.from) build(); },
    ready: x => made.some(s => x < s.door),
    speed: x => speedOn(zones(x))(x),
    lean: x => leanAt(zones(x), x),
    ground: x => groundAt(zones(x), x),
  };
}
