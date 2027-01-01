import type { ObstacleId, PlaceId, TrickId } from '../contract';
import type { Tonight } from '../content/tonight';
import type { Fetch } from '../content/wishes';
import { groundAt, leanAt } from './pace';
import { spotAt, type Spot } from './physics';
import { between, createRandom, pickOne } from './random';
import { buildStretch, speedOn, type Stretch, type StretchOptions } from './stretch';
import { speedAt } from './belts';
import type { Zone } from './things';
import { BOO, HOUSE, LATER, PLACE_ENDS, RARE, WATER } from './tuning';

/** The endless street. It is made one stretch after the other. */
export interface Street {
  readonly head: number;            // his clock when he lands behind a door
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
  begins?: number;                  // for tests: the first stretch made is the one at so many metres, and nothing nearer is there
  stood?: readonly ObstacleId[];    // for tests: as if these had stood on this street already, so that the others come first
  opens?: PlaceId; notFirst?: readonly PlaceId[]; // with later: the place it begins with; those that the last go began with, so that this one does not
  rows?: boolean;                   // he has found out about lids
  clear?: number;                   // seconds of empty street, once, for something rare
  horse?: boolean;                  // there must be something crossed out in The margin
  evening?: Tonight;                // what is special about it
  hush?: boolean;                   // she would like to hear nothing for a while
  kinder?: readonly ObstacleId[];   // each stands alone once
  known?: readonly ObstacleId[];    // version 1.4: what this save has met before this walk. What is from further out may come sooner then (FRESH in tuning.ts)
  fetch?: readonly Fetch[];         // what she would like him to bring. Each once, where it belongs
}

/** What a stretch is made of, and what comes of it: nothing else goes in, so it does not matter who makes it, or when it is ready. */
export interface Plan { id: number; spot: Spot; start: number; seed: number; o: StretchOptions }
export interface Planned { id: number; stretch: Stretch; said: string[]; stood: ObstacleId[]; kinder: ObstacleId[] }
/** Somebody who makes it on another thread: only the watch has one (watch/src/main.ts). take: what is ready; wait: stops until something is, and answers undefined when nothing will come. */
export interface Planner { ask(plan: Plan): void; take(id: number, wait: boolean): Planned | undefined }
export const planner: { at?: Planner } = {};
/** A thing at a time, so that whoever does it can look up in between. */
export function* carry({ id, spot, start, seed, o }: Plan): Generator<void, Planned> {
  const own = { ...o, said: [...o.said ?? []], stood: [...o.stood ?? []], kinder: [...o.kinder ?? []] }, work = buildStretch(spot, start, createRandom(seed), own);
  for (;;) { const { done, value } = work.next(); if (done) return { id, stretch: value, said: own.said, stood: own.stood, kinder: own.kinder }; yield; }
}
export function carryOut(plan: Plan): Planned { const work = carry(plan); for (;;) { const { done, value } = work.next(); if (done) return value; } }
let plans = 0;

/** Every night in another order. A place never follows itself. */
function shuffledPlaces(seed: number, many: number, { opens, notFirst = [], evening }: StreetOptions): (night: number) => readonly PlaceId[] {
  const nights: PlaceId[][] = [], r = createRandom(seed ^ 0x2f6e2b1);
  return n => {
    while (nights.length <= n) {
      const out: PlaceId[] = [], fixed = nights.length ? [] : evening?.opens ?? (opens ? [opens] : []);
      let left: PlaceId[] = [];
      while (out.length < many) {
        if (fixed[out.length]) { const id = fixed[out.length] as PlaceId; left = left.filter(q => q !== id); out.push(id); continue; }
        if (!left.length) left = ([1, 2, 3, 4, 5] as PlaceId[]).filter(q => !out.includes(q) || out.length >= 5);
        const last = out.at(-1) ?? nights.at(-1)?.at(-1), then = fixed[out.length + 1], old = nights.length ? [] : out.length < notFirst.length ? notFirst : [];
        const free = left.filter(q => q !== last && q !== then), choice = free.filter(q => !old.includes(q)), id = pickOne(r, choice.length ? choice : free.length ? free : ([1, 2, 3, 4, 5] as PlaceId[]).filter(q => q !== last && q !== then));
        left = left.filter(q => q !== id); out.push(id);
      }
      nights.push(out);
    }
    return nights[n]!;
  };
}

export function createStreet(seed: number, o: StreetOptions = {}): Street {
  const r = createRandom(seed), made: Stretch[] = [];
  const ends = o.later ? o.evening?.ends ?? LATER.ends : PLACE_ENDS, order = o.later ? shuffledPlaces(seed, ends.length, o) : undefined, spot = (x: number): Spot => spotAt(x, ends, order);
  const kinder = [...o.kinder ?? []]; // those that still have to stand alone
  const said: string[] = []; // the last phrases, so that none comes back at once
  const stood: ObstacleId[] = [...o.stood ?? []]; // version 1.5: the things from further out that have stood on this street, so that the others get their turn
  const sheets = o.evening?.boo ?? BOO.every, glasses = o.evening?.water;
  let nextBoo = (o.evening?.boo ? BOO.first : BOO.from) + between(r, 0, BOO.first), nextWater = glasses ? between(r, ...WATER.first) : undefined, work: Generator<void, Stretch> | undefined, sent: Plan | undefined; // sent: it is being made elsewhere

  const errand = (x: number, place: PlaceId): Fetch | undefined => o.fetch?.find(f => (!f.place || f.place === place) && x >= (f.from ?? 0) && !made.some(s => s.treats.some(t => t.fetch === f.id)));
  /** One thing further. True when a stretch is finished. ahead: there is time, and somebody else may do it. */
  function build(ahead = false): boolean {
    if (sent) {
      const come = planner.at?.take(sent.id, !ahead); if (!come && ahead) return false;
      const { stretch, ...lists } = come ?? carryOut(sent); sent = undefined; for (const [mine, theirs] of [[said, lists.said], [stood, lists.stood], [kinder, lists.kinder]] as [unknown[], unknown[]][]) mine.splice(0, mine.length, ...theirs);
      finish(stretch); return true;
    }
    const last = made[made.length - 1], from = last ? last.door : o.begins ? spot(o.begins).from : 0, starts = last || o.begins ? from + HOUSE.landing : 0;

    if (!work) {
      const seed = Math.floor(r() * 2 ** 31), all: StretchOptions = { firstRun: false, ...o, nextBoo, nextWater, said, stood, kinder, hush: o.hush && !made.some(s => s.hushed), fetch: errand(starts, spot(from).place), clear: o.clear && last && !made.some(s => s.space) && last.door + HOUSE.landing + RARE.spaceFrom > RARE.after ? o.clear : undefined };
      if (ahead && planner.at) { sent = { id: ++plans, spot: spot(from), start: starts, seed, o: all }; planner.at.ask(sent); return false; }
      work = buildStretch(spot(from), starts, createRandom(seed), all);
    }

    const { done, value } = work.next();
    if (!done) return false;
    work = undefined; finish(value); return true;
  }
  function finish(value: Stretch): void {
    made.push(value);
    const boo = value.treats.find(t => t.id === 'boo');
    if (boo) nextBoo = boo.x + between(r, ...sheets);
    if (glasses) nextWater = Math.max(value.door, (value.treats.filter(t => t.id === 'water').at(-1)?.x ?? value.start) + between(r, ...glasses));
  }
  function at(x: number): Stretch {
    while (!made.length || x >= made[made.length - 1]!.door) build();
    return made.find(s => x < s.door)!;
  }
  const zones = (x: number): Zone[] => at(x).zones;
  return {
    spot, at, head: o.later ? LATER.head : 0,
    prepare(x) { if (made.length && x >= made[made.length - 1]!.from) build(true); },
    ready: x => made.some(s => x < s.door),
    speed: x => { const s = at(x), v = speedOn(s.zones)(x); return s.belts?.length ? speedAt(s.belts, x, v) : v; },
    lean: x => leanAt(zones(x), x),
    ground: x => groundAt(zones(x), x),
  };
}
