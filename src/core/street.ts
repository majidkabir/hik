import type { PlaceId, TrickId } from '../contract';
import { groundAt, leanAt } from './pace';
import { spotAt, type Spot } from './physics';
import { between, createRandom } from './random';
import { buildStretch, speedOn, type Stretch } from './stretch';
import type { Zone } from './things';
import { BOO, HOUSE, LATER, PLACE_ENDS } from './tuning';

/** The endless street. It is made one stretch after the other. */
export interface Street {
  spot(x: number): Spot;            // night, place and doors at x
  at(x: number): Stretch;           // the stretch between two doors that x is in
  /** Works a little on the stretch after the one x is in, so that no single step has to make all of it. */
  prepare(x: number): void;
  ready(x: number): boolean;        // is it there already?
  speed(x: number): number;
  lean(x: number): number;
  ground(x: number): number;
}
export interface StreetOptions {
  firstRun?: boolean; trick?: TrickId;
  again?: boolean;                  // a second go, which gets going sooner
  later?: boolean;                  // he knows the way: other doors, places in any order, tricks anywhere
  opens?: PlaceId; notFirst?: readonly PlaceId[]; // with later: the place it begins with; those that the last go began with, so that this one does not
  rows?: boolean;                   // he has found out about lids
}

/** Every night in another order. A place never follows itself. */
function shuffledPlaces(seed: number, { opens, notFirst = [] }: StreetOptions): (night: number) => readonly PlaceId[] {
  const nights: PlaceId[][] = [], r = createRandom(seed ^ 0x2f6e2b1);
  return n => {
    while (nights.length <= n) {
      const left: PlaceId[] = [1, 2, 3, 4, 5], out: PlaceId[] = [], before = nights.length ? nights.at(-1)!.slice(-1) : notFirst;
      if (!nights.length && opens) out.push(...left.splice(opens - 1, 1));
      while (left.length) { const i = Math.floor(r() * left.length); if (out.length >= Math.max(1, before.length) || !before.includes(left[i]!)) out.push(...left.splice(i, 1)); }
      nights.push(out);
    }
    return nights[n]!;
  };
}

export function createStreet(seed: number, o: StreetOptions = {}): Street {
  const r = createRandom(seed), made: Stretch[] = [];
  const order = o.later ? shuffledPlaces(seed, o) : undefined, spot = (x: number): Spot => spotAt(x, order ? LATER.ends : PLACE_ENDS, order);
  let nextBoo = BOO.from + between(r, 0, BOO.first), work: Generator<void, Stretch> | undefined;

  /** One thing further. True when a stretch is finished. */
  function build(): boolean {
    const last = made[made.length - 1], from = last ? last.door : 0;
    work ??= buildStretch(spot(from), last ? from + HOUSE.landing : 0, createRandom(Math.floor(r() * 2 ** 31)), { firstRun: false, ...o, nextBoo });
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
    spot, at,
    prepare(x) { if (made.length && x >= made[made.length - 1]!.from) build(); },
    ready: x => made.some(s => x < s.door),
    speed: x => speedOn(zones(x))(x),
    lean: x => leanAt(zones(x), x),
    ground: x => groundAt(zones(x), x),
  };
}
