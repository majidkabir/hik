// Every number of docs/STORY.md. Metres and seconds. Nothing else in src/core holds a number that a designer may want to change.
import type { GagId, ObstacleId, PavementText, PlaceId, TrickId } from '../contract';

export const STEP = 1 / 120;
export const PREPARE_EVERY = 4; // steps between two pieces of work on the street behind the next door

/** Section 2. */
export const BODY = { half: 0.25, stand: 0.85, held: 0.6, duckTime: 0.08, reach: 0.6, middle: 0.43 };
export const HAT = { half: 0.15, tall: 0.18, tipped: 0.05, spin: 0.9 };
/** A near miss is written beside the thing in centimetres. Things that hang do not count: a bent lamp is always near. */
export const NEAR = { within: 0.45, shows: 1.2 };
export const HIC = {
  gravity: 24,
  tap: 0.1, full: 0.9, low: 0.8, high: 2.6,
  bigFrom: 1.15, big: 3.4, // held on the ground past the shaking, until he is completely still
  limit: 1.35, limitWater: 2.0,
  slip: 1.4, afters: 2, afterEvery: 1.0, after: 0.8,
  own: 2.6, ownFast: 2.0, ownFastAt: 500,
  markFrom: 1.2,
};
export const PACE = { slow: 3.0, gain: 1.7, over: 350, stepsPerSecond: 3, stepsPerSpeed: 0.25, countSteps: 4 };

/** Come down on one of these and it throws you on. `grace`: a toe on the edge counts. Metres above the lid: untouched, and with a finger down. */
export const LID = { ids: ['bin', 'barrier', 'cone'] as ObstacleId[], grace: 0.25, plain: 0.8, held: 0.5, squash: 0.35, shows: 1.2, told: 3, stays: 1.2 };
/** Bins front to front exactly one plain throw apart. Only for somebody who has landed on a lid before. */
export const ROW = { lids: 3, from: 60, chance: 0.45, bins: [3, 5] as const, cones: 4 };
export const HATS = 3;
/** A big enough hic close by, and the lamp stands up straight until he has gone. */
export const STARTLE = { height: 1.7, hears: 4.2, time: 1.4, atLeast: 0.2 };

/** Section 3. */
export const LEAN = { part: 0.12, wave: 9, ease: 4, hill: 0.45 };
export const GHOST = { apart: 1.6, fade: 0.12 };
export const TRICK = {
  length: [30, 45] as const,
  // 121 and not 125: three rounds with fair gaps are 38 m long, and the last 10 m before the door are clear
  first: { oneEye: 85, dejaVu: 121, catching: 170, words: 280, lean: 390 } satisfies Record<TrickId, number>,
  clearBefore: 0.5, clearAfter: 1.5,
  pairs: [['oneEye', 'lean'], ['dejaVu', 'catching'], ['dejaVu', 'words'], ['dejaVu', 'lean']] as TrickId[][],
  chance: 0.75, pairChance: 0.5, againChance: 0.5,
  slots: [14, 62] as const, slotsLater: [14, 54] as const, // metres into a place
  least: 15, // shorter than this it is not worth it
  repeats: 3, repeatLength: 52, repeatMiddle: 30,
};

/** Section 4. */
export const HOUSE = {
  width: 3.2, gate: 8, behindFrom: 16, behindTo: 8.6,
  keyAhead: 0.45, due: 1.0, creep: 0.72, bestCm: 3,
  flight: 1.2, high: 5.0, through: 0.9, landing: 4.5, gag: 2.6,
  turn: 0.35, narrowly: 10, sandwichCm: 30, sandwichAt: 0.62, sandwichFrom: [1.6, 3.4] as const,
};

/** Section 5. */
export const NIGHT = 500;
export const PLACE_ENDS = [60, 170, 280, 390, 500];
/** Once he knows the way (so many goes after the first door): doors sooner, places in any order, tricks anywhere, and an easy stretch to begin with. */
export const LATER = { goes: 3, ends: [45, 140, 245, 350, 500], notYet: ['jogger', 'ducks', 'barrier', 'crossout', 'undrawn'] as ObstacleId[], instead: ['lamp', 'bin'] as ObstacleId[] };

/** Section 6. Hit sizes. `lo` is the underside of things that hang. */
export interface Size { w: number; lo: number; hi: number }
const HANG = 5; // higher than he can go
export const SIZE: Record<ObstacleId, Size> = {
  kerb: { w: 0.3, lo: 0, hi: 0.2 },
  bin: { w: 0.7, lo: 0, hi: 1.0 },
  lamp: { w: 0.6, lo: 0.7, hi: HANG },
  washing: { w: 1.8, lo: 2.0, hi: HANG },
  bikes: { w: 3.0, lo: 0, hi: 1.0 },
  hammock: { w: 2.4, lo: 1.05, hi: HANG },
  undrawn: { w: 1.2, lo: 0, hi: 0 },
  cone: { w: 0.5, lo: 0, hi: 0.7 },
  barrier: { w: 0.3, lo: 0, hi: 1.6 },
  crossout: { w: 0.9, lo: 0, hi: 1.5 },
  ducks: { w: 2.0, lo: 0, hi: 0.35 },
  jogger: { w: 0.5, lo: 0, hi: 1.25 },
};
export const BIN_ASLEEP: Size = { w: 1.1, lo: 0, hi: 0.7 };
/** From the second night: a bin that hears a hic sits up. The first jogger to say good morning makes him start. A hole under the washing. */
export const BIN_SITS = { hears: 3, high: 1.0, time: 0.5 };
export const WASHING_HOLE = { chance: 0.4, at: 0.3 };
export const UNDRAWN_WIDE = { w: 2.4, fromPlace: 4 as PlaceId };
/** Walking slower than this he would have no time for the whole family. */
export const DUCKLINGS = { w: 1.4, below: 4.0 };
export const WASHING_KERB = 0.75;
export const LAMP = { bendFrom: 4.2, bentAt: 3, straight: 2.6 };
export const BIKES = { n: 6, hears: 5, apart: 0.08, fall: 0.15 };
export const CONE = { hears: 4, puff: 0.6, high: 1.9, calms: 0.3 };
export const JOGGER = { speed: 1.0, startsAt: 8.6, hiAt: 2.2, hiTime: 0.2 };
export const DUCKS = { lookFrom: 4, lookAt: 2.5 };
export const NOD = 0.7;
export const ASIDE = { ahead: 5, time: 0.4 };
/** Things exist from this far in front of him until they are this far behind the left edge. */
export const ALIVE = { ahead: 16, behind: 1 };

/** What each place is made of. "a+b" is a loaded pair: the hic held under a clears b. */
export type Pick = ObstacleId | 'lamp+barrier' | 'hammock+ducks' | 'row';
export const POOL: Record<PlaceId, Pick[]> = {
  1: ['kerb', 'bin', 'lamp'],
  2: ['bin', 'washing', 'bikes', 'hammock', 'lamp'],
  3: ['cone', 'cone', 'barrier', 'undrawn', 'lamp+barrier', 'lamp+barrier'],
  4: ['undrawn', 'crossout', 'bin', 'washing', 'hammock', 'lamp'],
  5: ['ducks', 'jogger', 'bikes', 'washing', 'kerb', 'hammock+ducks'],
};
export const PAIR_GAP: Partial<Record<Pick, number>> = { 'lamp+barrier': 0.76, 'hammock+ducks': 0.4 };
export const GAP = {
  notice: 0.2, spread: 0.18, slack: 0.4, slackOver: 220, early: 0.75, earlyOver: 30, // the first 60 m are kind
  rising: [[0.25, 1.05], [0.6, 0.85], [1, 0.7]] as const, // and so is the first part after a door: how far, and times the slack
  floor: 0.7, // the tightest there is, just before a door. What stands there has been proved like everything else
  window: 0.16, spare: 0.1, coneSpare: 0.2, coneAgain: 0.15, // a cone after a cone: he is thinking of cones already
 
  hangExit: 0.1, hangSpare: 0.25, hangEntry: 0.3,
  bikesExit: 0.1, bikesEntry: 0.45, washingExit: 0.35, washingEntry: 0.35,
  gift: 0.1, giftRoom: 0.6, stumble: 0.3, stumbled: 1.5, beforeDoor: 10,
  room: 6, // metres left free in front of a been-here, so that it can begin on time; and how early a pick-up may come
};
/** The generator tests itself: a way through with every release this far from failing, else a longer gap. */
export const PROOF = { margin: 0.05, wider: 0.3, tries: 12, settle: 0.1 };

/** Section 7. */
export const WATER = { from: 40, y: 2.1, lasts: 8, entry: 0.75, exit: 0.45, after: 2, between: [0.15, 0.75] as const, early: 0.4 }; // early: where a been-here needs the rest of the place
export const BOO = { from: 170, first: 60, every: [200, 300] as const, y: 0.9, lasts: 4, safe: 1.0, clear: 1.6, blink: 0.12, entry: 0.4, exit: 0.3 };
export const SANDWICH = { pop: 1.0, safe: 1.0 };

export const SNACK_TIME = 0.4;

/** Section 8. */
export const FALL = { lock: 0.5, again: 1.2, freeze: 0.12, sit: 0.9, sleep: 4, houseIn: 2.6, houseStands: 2.2, excuseAgain: 1 / 3, deep: 4, wakes: 0.5 };
export const DROP = { high: 3, time: 0.5 };
/** One more go: his own hic is already on its way and the first gap is short, so that something happens soon. The gap after that is kind. */
export const AGAIN = { head: 1.3, slack: 1.5, then: 1.4 };

/** Section 9. Every launch starts at the gate. The first run ever is fixed to the second trick, and two mistakes in it are free. */
export const FIRST = {
  start: -8, door: -4.5, due: 2.2, // seconds until his own hic at the gate
  mistakes: 2, loop: 60, shove: 5.5, shoveTime: 0.5, sorry: 1.2, room: 1.9, // seconds between a thing that moved and the next
  taught: 0.4, // a hold this long shows what holding does; only after one do mistakes count
  thumbHold: 0.85, thumbTap: 0.15, thumbAhead: 6,
  things: [['bin', 16.8], ['lamp', 29], ['bin', 38], ['kerb', 47]] as [ObstacleId, number][],
  bikesAfterGift: 4.2,
  eye: { from: 83, to: 106, things: [['bin', 88], ['lamp', 94], ['bin', 102.3]] as [ObstacleId, number][] },
  preben: 112.5, afterPreben: 7,
};

/** Things that need a long hold are announced at the right edge this long before they are seen, so that there is time to decide. */
export const COMING = { ids: ['crossout', 'barrier', 'jogger'] as ObstacleId[], notice: 0.25, least: 0.45 };

/** Section 10. */
export const CAMERA = {
  near: 5.8, far: 6.8, farAt: 500, hik: 0.14,
  // At a door: from the gate on the street widens, he gets ahead to just under the middle, and is back in his place 1.5 s after the landing
  wide: 8, atHouse: 0.48, home: 1.5, narrows: 2.5,
};

/** Text on the pavement: metres past the landing, or past Hik for `ahead`. */
export const TEXT = {
  margin: 0.25, stay: { title: Infinity, measure: 1.6, place: 1 } as Partial<Record<PavementText['style'], number>>, houseNote: 2.6,
  title: -1, firstPlace: 5.5, sandwich: 6, place: 13, night: 4, ahead: 1.2, sorry: 2.6, stays: 14,
};

export const GAG_ORDER: GagId[] = ['overRoof', 'spoon', 'turnsRound', 'doormat', 'straightThrough', 'withThePost', 'houseHasIt', 'otherSide', 'birdBox', 'highDoor', 'goodEvening', 'lace'];
