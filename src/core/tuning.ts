// Every number of docs/STORY.md. Metres and seconds. Nothing else in src/core holds a number that a designer may want to change.
import type { GagId, ObstacleId, PavementText, PhotoId, PlaceId, RareId, TrickId, WishId } from '../contract';

export const STEP = 1 / 120;
export const PREPARE_EVERY = 4; // steps between two pieces of work on the street behind the next door

/** Section 2. */
export const BODY = { half: 0.25, stand: 0.85, held: 0.6, duckTime: 0.08, reach: 0.6, middle: 0.43 };
export const HAT = { half: 0.15, tall: 0.18, tipped: 0.05, spin: 0.9 };
/** A near miss is written beside the thing in centimetres. Things that hang do not count: a bent lamp is always near. */
export const NEAR = { within: 0.25, shows: 1.2 };
export const HIC = {
  gravity: 24,
  tap: 0.1, full: 0.9, low: 0.8, high: 2.6,
  bigFrom: 1.15, big: 3.4, // held on the ground past the shaking, until he is completely still
  limit: 1.35, limitWater: 2.0,
  slip: 1.4, afters: 2, afterEvery: 1.0, after: 0.8,
  own: 2.6, ownFast: 2.0, ownFastAt: 500,
  markFrom: 1.2,
  feels: 0.6, // seconds before his own hic that he feels it coming (HikView.due)
};
/**
 * How fast he walks: `slow` at the door, `gain` more within the first 600 m, and `further` more on the long way out, so that a good walk gets quicker instead of only longer (Majid, 29 December; 5.2 m/s at 600 m, 5.8 at 1300, 6.7 at 5000; until 1.13 it was never more than 4.7).
 * The street is planned in seconds and the view widens with him (CAMERA.sees), so everything stays as possible as it was; only the eye has less time to spare. tests/pace.test.ts walks it. OLD_PLACES (tests/places.ts): the tests that look at one thing with the old numbers.
 */
export const PACE = { slow: 3.0, gain: 1.7, over: 260, further: 2.1, far: 1800, stepsPerSecond: 3, stepsPerSpeed: 0.25, countSteps: 4 };
if ((globalThis as { OLD_PLACES?: boolean }).OLD_PLACES) Object.assign(PACE, { over: 350, further: 0 });

/** Come down on one of these and it throws you on. `grace`: a toe on the edge counts, and in a row a whole foot, because there is no way out of one. Metres above the lid: untouched, and with a finger down. */
export const LID = { ids: ['bin', 'barrier', 'cone'] as ObstacleId[], grace: 0.25, row: 0.45, plain: 0.8, held: 0.5, squash: 0.35, shows: 1.2, told: 3, stays: 1.2 };
/** Bins front to front exactly one plain throw apart. Only for somebody who has landed on a lid before. */
export const ROW = { lids: 3, from: 60, chance: 0.45, bins: [3, 5] as const, cones: 4 };
/** The street talks in sentences: several things with gaps of their own, in seconds from the back of one to the front of the next. `late`: only from 140 m on, or from there on, for who holds in the air. `hard`: the hardest one of a place comes last before a door. */
export interface Phrase { ids: ObstacleId[]; gaps: number[]; places: PlaceId[]; hard: number; late?: true | number; firstNight?: true; fast?: true; beat?: number } // beat: front to front, in seconds, instead of gaps
export const PHRASES: Record<string, Phrase> = {
  politeTwice: { ids: ['lamp', 'lamp'], gaps: [0.12], places: [1, 2, 4], hard: 1 },
  spend: { ids: ['lamp', 'bin'], gaps: [0.76], places: [1, 2, 4], hard: 2 },
  upDownUp: { ids: ['bin', 'lamp', 'bin'], gaps: [0.7, 0.76], places: [1, 2, 4], hard: 5, late: true },
  march: { ids: ['bin', 'bin', 'bin'], gaps: [1.15, 1.15], places: [1, 2, 4], hard: 4, late: true },
  family: { ids: ['cone', 'cone', 'cone', 'cone'], gaps: [], beat: 0.61, places: [3], hard: 3 },
  prebens: { ids: ['hammock', 'hammock'], gaps: [0.1], places: [2, 4], hard: 2 },
  hush: { ids: ['hammock', 'lamp', 'bin'], gaps: [0.15, 0.76], places: [2, 4], hard: 6, late: true },
  ring: { ids: ['bikes', 'washing'], gaps: [0.35], places: [2, 5], hard: 2 },
  digging: { ids: ['barrier', 'barrier'], gaps: [1.4], places: [3], hard: 5, late: true },
  moth: { ids: ['undrawn', 'undrawn'], gaps: [1.0], places: [3, 4], hard: 4, late: 245 },
  horses: { ids: ['crossout', 'crossout'], gaps: [1.5], places: [4], hard: 7, late: 350 },
  lidWash: { ids: ['bin', 'washing'], gaps: [0.7], places: [2, 4], hard: 3 },
  rush: { ids: ['jogger', 'jogger', 'jogger'], gaps: [1.4, 1.4], places: [5], hard: 6, late: 245, firstNight: true },
  moving: { ids: ['ducks', 'jogger'], gaps: [1.45], places: [5], hard: 5, late: 245, fast: true },
  strike: { ids: ['skateboard', 'bin', 'bin'], gaps: [0.95, 0.95], places: [1, 2, 4], hard: 3 }, // version 1.4: a board, and what it is for. On foot it is a hop and two bins
  shopping: { ids: ['trolley', 'lamp', 'lamp'], gaps: [0.9, 0.12], places: [1, 2, 4], hard: 3 }, // band B: a trolley, and what it is for. On foot it is a hop and two lamp posts to duck under
};
export const PHRASE = { chance: 0.55, favourite: 0.5, breath: 0.2, late: 140, apart: 2, tries: 4, settle: 0.6, harder: { from: 600, over: 900, most: 0.8 } }; // harder: from there on two sentences come to mind, and more and more often it is the harder one that is said
export const HATS = 3;
/** Room for two: from above he can come down in Preben's hammock. It swings once and throws him on. Metres above the pavement, and above the bed. */
export const HAMMOCK = { from: 1.5, least: 1.8, y: 1.27, middle: 0.44, time: 0.5, settles: 0.12, throws: 2.2 };
/** A big enough hic close by, and the lamp stands up straight until he has gone. */
export const STARTLE = { height: 1.7, hears: 4.2, time: 1.4, atLeast: 0.2, under: 0.45 }; // under: any hic, if it was only so many metres too early to be out from under it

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
/** Section 5, night 3: the other way. Only the picture and the sound know about it (otherway.ts). When he turns, and when the page does: parts of his flight past the house. When she sees it: seconds since his hiccup; the flight takes 1.2. */
export const OTHERWAY = { night: 3, him: [0.04, 0.24] as const, page: [0.12, 0.94] as const, sees: [1.1, 1.36] as const };
export const PLACE_ENDS = [60, 170, 280, 390, 500];
/** Once he knows the way (so many goes after the first door): doors sooner, places in any order, tricks anywhere, and an easy stretch to begin with. */
export const LATER = { goes: 3, head: 0.8, // seconds: behind a door his own hic is already on its way
  ends: [45, 140, 245, 350, 500], notYet: ['jogger', 'ducks', 'barrier', 'crossout', 'undrawn', 'washing'] as ObstacleId[], instead: ['lamp', 'bin'] as ObstacleId[] };

/** Every go is another evening, from this many goes on. `patience`: so long after the last one that only comes once in a hundred, the next go gets one. */
export const EVENING = { from: 4, apart: 10, rare: 1 / 20, rareFrom: 15, once: 1 / 100, onceFrom: 40, patience: 149, untidy: 1.2, tidies: 0.3, wakes: 1.61, sleepless: [3, 4] as PlaceId[] };
/** No hiccups tonight: he walks up to the wrong door, and the key fits. Seconds since then. */
export const WRONG = { door: 25, stands: 0.45, hic: 3.2, name: 6 };

/** Sights, in seconds and metres of street. `apart`: so many others before one returns. */
export const SIGHTS = { first: [6, 10] as const, every: [19, 25] as const, apart: 18, seen: 1, hears: [3, 11] as const, gone: 16, beforeDoor: 27 };
/** Rare things. */
export const RARE = {
  from: 6, after: 60, chance: { hand: 1 / 100, horse: 1 / 20, friend: 1 / 20, late: 1 / 5, gust: 1 / 5, lampWalk: 1 / 5 } satisfies Record<RareId, number>,
  late: 4.6, space: { late: 4.7, hand: 3 }, spaceFrom: 24, gustFrom: 34,
  friend: { behind: 1.6, ahead: 1.2, sways: 0.5, slowly: 0.7, keepsUp: 0.9, stands: 0.6 },
  horse: { wakes: 1.9, up: 1.2, seat: 0.98, back: 1.0, metres: 40 },
  hand: { draw: 1.8, room: 0.3, inside: 0.6, beside: 0.2, fades: 1.6, rubs: 2.4 },
};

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
  cat: { w: 0.5, lo: 0, hi: 0.25 }, // he falls over it only if he steps on it: the middle of his feet, as for a hole
  skateboard: { w: 0.8, lo: 0, hi: 0.12 },
  pigeons: { w: 1.6, lo: 0, hi: 0.3 }, // nothing of them is solid
  dog: { w: 0.4, lo: 0, hi: 0.3 }, // nor of the dog: it is behind a fence
  sprinkler: { w: 1.0, lo: 0, hi: 0.3 }, // the wet part of the pavement. Only the middle of his feet counts, as for a hole
  mattress: { w: 1.9, lo: 0, hi: 0.34 }, // version 1.5, band A. Nothing of it ends a walk: he hops it, or lies on it
  cement: { w: 2.0, lo: 0, hi: 0.05 }, // flat, and wet. Only the middle of his feet counts
  newspaper: { w: 0.6, lo: 0, hi: 0.3 }, // where it meets him. Until then it is in the air
  parrot: { w: 0.9, lo: 0, hi: 0.3 }, // the window it sits in, over his hat. Nothing of it is in his way
  hose: { w: 2.2, lo: 0, hi: 0.34 }, // from the tap to the peg. Flat it is nothing; tight it is a line at shin height
  yawn: { w: 0.65, lo: 0, hi: 1.75 }, // the neighbour at his gate. He stands beside the way, not in it
  cyclist: { w: 1.75, lo: 0, hi: 1.75 }, // her bicycle, from the back of the back wheel. She passes beside him: only whoever is in the air meets her
  puddle: { w: 1.4, lo: 0, hi: 0.05 }, // flat. Walking through it is nothing; it matters only where he comes down
  football: { w: 1.1, lo: 0, hi: 0.95 }, // the piece of garden wall that the child stands on. It is behind the pavement: nothing of it is in his way
  gate: { w: 1.2, lo: 0, hi: HANG }, // shut, and taller than he can go. Open, nothing of it is solid
  pram: { w: 1.05, lo: 0, hi: 1.05 }, // it stands at the edge of the pavement and he walks past it: nothing of it is solid
  trolley: { w: 0.95, lo: 0, hi: 0.8 }, // the rim of its basket. Whoever comes down in it rides
  lead: { w: 2.1, lo: 0, hi: 1.25 }, // a dog, a lead and the jogger, from its nose to her back. Low in front and high behind: LEAD
  sofa: { w: 2.6, lo: 0, hi: 1.3 }, // two removal men and the sofa between them. He comes down on it from above (SOFA)
  watchman: { w: 1.4, lo: 0, hi: 0.55 }, // his pole, lying in its forks. Lifted it hangs: WATCHMAN
  flowers: { w: 1.6, lo: 0, hi: 0.78 }, // a bed at the edge of the pavement: nothing of it is solid
  seesaw: { w: 2.6, lo: 0, hi: 0.84 }, // the whole plank. Its near end is up, so high; only that end can be landed on (SEESAW)
  crossing: { w: 2.05, lo: 0, hi: 0.8 }, // from its post to the far side of the bonnet. Only the bonnet is solid, and only while the car is out (CROSSING)
  squeak: { w: 0.46, lo: 0, hi: 0.32 }, // a parcel. Nothing of it is solid: he walks into it and it opens
  mower: { w: 0.6, lo: 0, hi: 0.5 }, // a robot lawn-mower, while it is out on the pavement. On the grass nothing of it is in the way
  letterbox: { w: 0.46, lo: 0, hi: 1.2 }, // a letterbox at the wall. Nothing of it is in the way: it only takes his hat as he goes by
  leaves: { w: 1.2, lo: 0, hi: 0.8 }, // a wheelbarrow heaped with leaves. Nothing of it stops him: whoever touches it has them in his face
  kite: { w: 1.75, lo: 0.66, hi: 0.9 }, // a kite string, as far as it is at the height of his head: the part to duck under. Its low end, by the peg, is stepped over (KITE)
  cure: { w: 2.4, lo: 0.7, hi: 5 }, // the neighbour with a cure, and his fence: as long as it is, the breath is held. Nothing of it is solid
  // band G sizes (3000 to 3500 m)
  wedding: { w: 6.5, lo: 0, hi: 1.9 }, // a table along the street, from the stool to the end. Only the cake on its far end is solid (WEDDING)
  yesterday: { w: 0.5, lo: 0, hi: 1.2 }, // himself, a day ago. Nothing of him is in anybody's way
  torch: { w: 0.7, lo: 0, hi: 1.85 }, // the neighbour with his torch, at his gate. He stands beside the way; what matters is the light, in front of him (TORCH)
  crystal: { w: 0.6, lo: 0, hi: 1.25 }, // the shopkeeper, where he stands when he has come out. His shop is beside the way, and he is in it until something breaks (CRYSTAL)
  drawbridge: { w: 4.6, lo: 0, hi: 0.05 }, // a canal, and a bridge of two halves over it. Only the open water between them is a hole (DRAWBRIDGE)
  moles: { w: 6.65, lo: 0, hi: 0.3 }, // four molehills in a row, from the front of the first to the back of the last. Nobody falls over them: they come up under his feet (MOLES)
  sweeper: { w: 0.4, lo: 0, hi: 2 }, // the place where a street-sweeping machine turns up behind him. Nothing of it is in his way (SWEEPER)
  snail: { w: 0.42, lo: 0, hi: 0.32 }, // it overtakes him. Nothing of it is in his way
  duckling: { w: 0.3, lo: 0, hi: 0.26 }, // a lost duckling. Nothing of it is ever in the way: it hops up on to his hat
  photo: { w: 1.1, lo: 0, hi: 1.8 }, // a street photographer beside the way, with a camera on three legs. Nothing of him is in the way
  geese: { w: 2.1, lo: 0, hi: 0.5 }, // a goose and her three children, walking his way. So high with her neck down (GEESE.neck while it is up)
  bucket: { w: 2.1, lo: 0.69, hi: HANG }, // the window cleaner's bucket on its rope: as far as it swings at the height of his head. Its underside where it is lowest; where it is, and when: BUCKET
  scooters: { w: 0.75, lo: 0, hi: 0.55 }, // one of three children on scooters, crouched low: they come towards him one after another
  blower: { w: 4.8, lo: 0, hi: 1.5 }, // a man with a leaf blower at the far end of his wind, beside the way. Nothing of it is solid: BLOWER
  stairs: { w: 3.6, lo: 0, hi: 0.18 }, // six steps up and six down, painted like a glockenspiel. Nothing of them is in the way: he goes up and down them, slower (STAIRS)
  musician: { w: 0.9, lo: 0, hi: 1.85 }, // band I. A one-man band on his case, beside the way
  zebra: { w: 2.8, lo: 0, hi: 1.6 }, // band I. A zebra crossing, with a zebra on it from 0.6 to 2.3 m, beside his line. Nothing of it is solid: it kicks (ZEBRA)
  gum: { w: 0.3, lo: 0, hi: 0.05 }, // band I. Chewing gum, flat. Only the middle of his feet counts
  marathon: { w: 1.7, lo: 0, hi: 1.25 }, // band I. Five runners of the marathon, close together, from the front
  arcade: { w: 1.5, lo: 0, hi: 3 }, // band I. The mouth of an arcade. How long it is: ARCADE. Nothing of it is in his way
  neon: { w: 3.6, lo: 0, hi: 0.7 }, // band I. A neon sign, over the houses. Only its letters are ever in the way, once they come down (NEON)
  queue: { w: 3.5, lo: 0, hi: 1.6 }, // band I. Six people outside the bakery. Nothing of them is solid: he joins them, or goes over them
  owl: { w: 0.5, lo: 0, hi: 1.8 }, // band I. An owl on a post, beside the way
  cold: { w: 1.4, lo: 0, hi: 0.3 }, // band I. A corner where it is winter, beside the way
  // band J, from 5100 m (far-j.ts)
  statue: { w: 0.7, lo: 0, hi: 1 }, lampsabed: { w: 1.6, lo: 0, hi: 0.4 }, moon: { w: 1.3, lo: 0.7, hi: HANG }, hand: { w: 0.7, lo: 0, hi: 1 }, everything: { w: 1, lo: 0, hi: 0.7 }, preben: { w: 1.6, lo: 1, hi: HANG }, desk: { w: 1.4, lo: 0, hi: 0.9 },
  eraser: { w: 1, lo: 0, hi: 2.1 }, joggerwalks: { w: 0.5, lo: 0, hi: 1.15 }, house: { w: 6.2, lo: 0, hi: 3.9 }, // these are not in the way
  scarecrow: { w: 0.5, lo: 0, hi: 1.8 }, // band I. A scarecrow behind the garden wall. Nothing of it is in the way
  // band C sizes
  scaffold: { w: 10, lo: 0, hi: 1.5 }, // all of it, from the foot of the plank to where the other one ends. Nothing of it is solid
  bags: { w: 0.7, lo: 0, hi: 1.6 }, // the neighbour with her shopping. She stands beside the way
  underpass: { w: 1.5, lo: 0, hi: 2.6 }, // the mouth of it. How long it is: UNDERPASS. Nothing of it is in his way
  balloons: { w: 0.5, lo: 0, hi: 0.3 }, // the railing that they are tied to. It is beside the way
  trampoline: { w: 1.6, lo: 0, hi: 0.5 }, // the trampoline alone. Its garden shed is behind it (TRAMPOLINE)
  boom: { w: 2.65, lo: 0.74, hi: 0.88 }, // the boom of a level crossing when it is down. The post is beside the way
  beachball: { w: 0.6, lo: 0, hi: 0.6 }, // the ball itself, on the pavement. How high it is where: far-c.ts
  alarm: { w: 2.3, lo: 0, hi: 1.2 }, // a parked car, asleep at the kerb. It stands beside the way: nothing of it is in his way
  garage: { w: 1.3, lo: 0.7, hi: HANG }, // a roller door in its frame. How high its underside is, its round says (GARAGE)
  drone: { w: 20, lo: 2, hi: HANG }, // as far as it goes with him; its parcel hangs so high over the pavement (DRONE)
  bus: { w: 5.2, lo: 1.9, hi: HANG }, // a town bus at its stop, across the pavement: he walks through it. Its roof is so high; its two doors are open unless somebody hiccups (BUS)
  otherhik: { w: 0.5, lo: 0, hi: 1 }, // another Hik, on his way to the other end of the street. Nothing of him is in the way: they pass (OTHER)
  paperboy: { w: 0.4, lo: 0, hi: 0.22 }, // a bundle of papers where it has come down. The boy who threw it rides beside the way (PAPERS)
  steam: { w: 0.7, lo: 0, hi: 0.06 }, // a manhole lid, flat. Only the middle of his feet counts, and only while it puffs (STEAM)
  swing: { w: 0.5, lo: 0, hi: 0.6 }, // the seat of a garden swing. Its frame, 1.8 m of it, is in nobody's way (SWING)
  gnomes: { w: 3, lo: 0, hi: 0.95 }, // a row of six garden gnomes, each taller than the one before. Standing they are in the way; lying down they are a ramp (GNOMES)
  fog: { w: 21, lo: 0, hi: 0.05 }, // fog, so many metres of it. It is nothing: what stands in it is the thing (FOG)
  // band F, from 2500 m (core/far-f.ts)
  bubble: { w: 1.5, lo: 0, hi: 1.5 }, // a soap bubble. He walks through it
  band: { w: 0.8, lo: 0, hi: 1.5 }, // one of a marching band: this is the tuba. The others are smaller: BAND
  castle: { w: 3.6, lo: 0, hi: 0.5 }, // a bouncy castle. Nobody walks into it: it takes him (CASTLE)
  carpet: { w: 12, lo: 0, hi: 0.05 }, // a red carpet. He walks on it. Only the middle of his feet counts
  feather: { w: 0.9, lo: 0, hi: 0.3 }, // a window over his hat, and a pillow fight in it. Nothing of it is in his way
  plank: { w: 4, lo: 0, hi: 0.05 }, // a trench, and one plank over it. Only the middle of his feet counts, and only when he hiccups
  revolving: { w: 1.7, lo: 0, hi: 2.4 }, // a revolving door. He goes in, and it is about where he comes out (REVOLVE)
  fountain: { w: 3.2, lo: 0, hi: 1 }, // a fountain let into the pavement, and three frogs in it. Only a jet is in his way, and only while it spits: FOUNTAIN
  walkway: { w: 8, lo: 0, hi: 0.12 }, // a moving walkway: he walks on it. Nothing of it is in his way
  springs: { w: 0.66, lo: 0, hi: 0.4 }, // a pair of shoes with springs under them. They jump on to his feet (SPRINGS)
  /*Fs*/
  // band H, from 3570 m
  drum: { w: 3.2, lo: 0, hi: 0.52 }, // a big drum, skin up. He comes down on it from above; its side is in the way (DRUM)
  wind: { w: 0.4, lo: 0, hi: 2.9 }, // a pole with flags on it, beside the way. Where it blows: WIND
  roofs: { w: 12, lo: 0, hi: 1.35 }, // three parked cars, nose to tail, beside the way: a second road over their tops. Nothing of them is in the way (ROOFS)
  film: { w: 20, lo: 0, hi: 0.05 }, // a film set, from the mark where a take begins to the end of the scene. Nothing of it is solid: the crew stand beside the way (FILM)
  skates: { w: 0.8, lo: 0, hi: 0.3 }, // a pair of roller skates that cannot stand still. Nothing of them is in the way: he has them on (SKATES)
  icecream: { w: 3.4, lo: 0, hi: 2.95 }, // the ice-cream van. It rolls along on the houses' side: nothing of it is in the way (ICE)
  followers: { w: 0.65, lo: 0, hi: 0.7 }, // a cat that sits beside the way and looks at him. Nothing of it is in the way: FOLLOWERS
};
export const BIN_ASLEEP: Size = { w: 1.1, lo: 0, hi: 0.7 };
/** From the second night: a bin that hears a hic sits up. The first jogger to say good morning makes him start. A hole under the washing. */
export const BIN_SITS = { hears: 3, high: 1.0, time: 0.5 };
export const WASHING_HOLE = { chance: 0.4, at: 0.3 };
export const UNDRAWN_WIDE = { w: 2.4, fromPlace: 4 as PlaceId };
/** Walking slower than this he would have no time for the whole family. */
export const DUCKLINGS = { w: 1.2, below: 4.4, from: 4.0 }; // from: this fast, and they come right behind something else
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
export type Pick = ObstacleId | 'lamp+barrier' | 'hammock+ducks' | 'row' | 'cat+bin' | 'cat+cone' | 'dog+lamp' | 'bin+puddle' | 'pram+bin' | 'flowers+bin' | 'otherhik+bin' | 'swing+undrawn' | 'paperboy+paperboy+paperboy' | 'everything+everything+everything' | 'paperboy+paperboy+paperboy+paperboy' | 'marathon+marathon+marathon+marathon+marathon+marathon' | 'letterbox+letterbox' | 'letterbox+cone+letterbox' | 'letterbox+cone+cone+letterbox'
  | 'balloons+undrawn' | 'blower+undrawn' | 'scooters+scooters+scooters'
  | 'band+band' | 'band+band+band' | 'bubble+bin' | 'walkway+bin' // band C // band F
  | 'moles+undrawn'; // band G
export const POOL: Record<PlaceId, Pick[]> = {
  1: ['kerb', 'bin', 'lamp'],
  2: ['bin', 'washing', 'bikes', 'hammock', 'lamp'],
  3: ['cone', 'cone', 'barrier', 'undrawn', 'lamp+barrier', 'lamp+barrier'],
  4: ['undrawn', 'crossout', 'bin', 'washing', 'hammock', 'lamp'],
  5: ['ducks', 'jogger', 'bikes', 'washing', 'kerb', 'hammock+ducks'],
};
export const PAIR_GAP: Partial<Record<Pick, number>> = { 'lamp+barrier': 0.76, 'hammock+ducks': 0.4, 'cat+bin': 1.7, 'cat+cone': 1.7, 'dog+lamp': 0, 'bin+puddle': 0.4, 'pram+bin': 0.5, 'flowers+bin': 0.25, 'blower+undrawn': -0.73, 'otherhik+bin': -0.3, 'swing+undrawn': 0.7,
  'bubble+bin': 0.7, 'walkway+bin': 0.6 /* band F: he sees it from the belt, and everything comes sooner */ }; // behind a cat: time for a small hop over it and a real one after. Behind a flower bed: the hop over the bin is thrown half a metre back in the air, or begins after the sneeze
/** Band B: the same for what is more than a pair. Two letterboxes: his hat is in the post from the one to the other. */
export const BLOCK_GAPS: Partial<Record<Pick, number[]>> = { 'band+band+band': [1.6, 1.6], 'band+band': [1.6], 'letterbox+letterbox': [1.3], 'scooters+scooters+scooters': [0.95, 0.95], 'paperboy+paperboy+paperboy': [0.765, 0.765], 'paperboy+paperboy+paperboy+paperboy': [0.765, 0.765, 0.765], 'letterbox+cone+letterbox': [1.0, 0.7], 'letterbox+cone+cone+letterbox': [1.0, 0.95, 0.7] };

/**
 * Version 1.4, further out: things that nobody meets on the first night. `from`: the first metre at which each may stand. Once a save has met one (Progress.met), it may stand `sooner` metres
 * earlier on later walks, never before `never`. `first`: how it stands the first time, alone and with room; `cones`: the same where the street is made of cones. `then`: what else it does once he knows it.
 * None of them stands where the world is drunk, or in the easy stretch that a walk begins with.
 */
export interface Fresh { from: number; first: Pick; cones?: Pick; then?: Pick[] }
/** chosen: how often something new is taken when both are there. */
export const NEW = { sooner: 200, never: 300, chosen: 0, cones: 3 as PlaceId, most: 5, running: 3, blames: 3, named: 0.4 }; // most: so many of those that he knows are on offer at a time, those first that have stood least on this street. running: so many first meetings come one after the other, and then the street says a sentence. blames: seconds after one of them did something to him in which a fall is its fault
export const FRESH: Partial<Record<ObstacleId, Fresh>> = {
  cat: { from: 550, first: 'cat+bin', cones: 'cat+cone' },
  sprinkler: { from: 650, first: 'sprinkler' },
  skateboard: { from: 750, first: 'skateboard' },
  pigeons: { from: 850, first: 'pigeons' },
  dog: { from: 950, first: 'dog', then: ['dog+lamp'] },
  // version 1.5, band A
  mattress: { from: 780, first: 'mattress' },
  football: { from: 800, first: 'football' },
  puddle: { from: 820, first: 'puddle', then: ['bin+puddle'] },
  cyclist: { from: 850, first: 'cyclist' },
  yawn: { from: 880, first: 'yawn' },
  hose: { from: 900, first: 'hose' },
  parrot: { from: 930, first: 'parrot' },
  cement: { from: 950, first: 'cement' },
  newspaper: { from: 980, first: 'newspaper' },
  // band B
  gate: { from: 1050, first: 'gate' },
  pram: { from: 1080, first: 'pram', then: ['pram+bin'] },
  trolley: { from: 1100, first: 'trolley' },
  crossing: { from: 1130, first: 'crossing' },
  seesaw: { from: 1160, first: 'seesaw' },
  flowers: { from: 1190, first: 'flowers', then: ['flowers+bin'] },
  watchman: { from: 1280, first: 'watchman' },
  sofa: { from: 1220, first: 'sofa' },
  lead: { from: 1250, first: 'lead' },
  // band B, from 1310 m
  squeak: { from: 1310, first: 'squeak' },
  mower: { from: 1340, first: 'mower' },
  letterbox: { from: 1370, first: 'letterbox+letterbox', then: ['letterbox+cone+letterbox', 'letterbox+cone+cone+letterbox'] },
  leaves: { from: 1400, first: 'leaves' },
  kite: { from: 1430, first: 'kite' },
  cure: { from: 1460, first: 'cure' },
  // band F
  bubble: { from: 2500, first: 'bubble', then: ['bubble+bin'] },
  band: { from: 2550, first: 'band+band+band', then: ['band+band'] },
  castle: { from: 2600, first: 'castle' },
  carpet: { from: 2650, first: 'carpet' },
  feather: { from: 2700, first: 'feather' },
  plank: { from: 2750, first: 'plank' },
  revolving: { from: 2800, first: 'revolving' },
  fountain: { from: 2850, first: 'fountain' },
  walkway: { from: 2950, first: 'walkway', then: ['walkway+bin'] },
  springs: { from: 2900, first: 'springs' },
  /*Ff*/
};
/** What is from further out and never ends a walk. Nobody needs an excuse for these. */
export const HARMLESS: ObstacleId[] = ['skateboard', 'pigeons', 'dog', 'mattress', 'football', 'puddle', 'yawn', 'parrot', 'cement', 'newspaper', 'duckling', 'photo', 'blower', 'stairs', 'otherhik', 'steam', 'fog', /*F*/ 'walkway', 'carpet', 'bubble', 'castle', 'feather', 'revolving', 'springs'];
/** Version 1.5: what he never bumps into, whatever it does to him otherwise (far.ts). */
export const SOFT: ObstacleId[] = ['mattress', 'football', 'puddle', 'yawn', 'parrot', 'cement', 'newspaper', 'duckling', 'photo', 'blower', 'stairs', 'otherhik', 'steam', 'fog', /*F*/ 'walkway', 'carpet', 'bubble', 'castle', 'feather', 'revolving', 'springs'];
/** And what is in nobody's way: the way-finder walks through it, and the bot does not think about it. */
export const NOBODYS: ObstacleId[] = ['football', 'parrot', 'newspaper', 'duckling', 'photo', 'fog', /*F*/ 'walkway'];
/** Seconds of street that such a thing needs in front of it and behind it; `lead`, `trail`: and so many metres more in front and behind, at his pace. */
export const ROOM: Partial<Record<ObstacleId, { entry: number; exit: number; lead?: number; trail?: number }>> = {
  springs: { entry: 0.5, exit: 0.3 },
  revolving: { entry: 0.3, exit: 0.6, lead: 8 },
  feather: { entry: 0.5, exit: 1.4 },
  castle: { entry: 0.4, exit: 1.5 },
  fountain: { entry: 0.6, exit: 0.5 },
  band: { entry: 1.1, exit: 0.75 },
  bubble: { entry: 0.4, exit: 2.6 },
  plank: { entry: 0.4, exit: 1.2 },
  carpet: { entry: 0.3, exit: 0.3 },
  walkway: { entry: 0.3, exit: 0.5 },
  newspaper: { entry: 0.5, exit: 1.3 }, // behind it: for as long as he sees nothing
  parrot: { entry: 0.2, exit: 0.2 },
  gnomes: { entry: 0.9, exit: 0.75 }, // before them: time to hiccup, and to be down again. Behind them: where their end throws him
  fog: { entry: 0.3, exit: 0.4 },
  swing: { entry: 0.65, exit: 1.65 }, // behind it: as far as it throws him
  steam: { entry: 0.45, exit: 1.3 }, // behind it: the highest jump there is
  otherhik: { entry: 0.5, exit: 0.75 }, // behind him: the hop that he did not choose
  bus: { entry: 1.1, exit: 0.7 }, // behind it: he comes out of it in the air, or just down from his own, and has to see what is next. before it: time to have hiccuped, and for the doors to have opened again
  drone: { entry: 0.6, exit: 0.35 }, // before it: time to come down from a big one
  hose: { entry: 0.35, exit: 0.45, lead: 3 },
  yawn: { entry: 0.3, exit: 1.1, lead: 3.5 }, // behind him: until the yawn is over
  cyclist: { entry: 0.3, exit: 1.6 }, // behind her mark: until she is past him
  puddle: { entry: 0.2, exit: 0.3, trail: 1.5 }, // behind it: the slide, and a moment to see where he is
  football: { entry: 0.3, exit: 0.45, lead: 5 },
  duckling: { entry: 0.4, exit: 0.3 },
  photo: { entry: 0.4, exit: 0.4 },
  blower: { entry: 0.4, exit: 0.2 },
  stairs: { entry: 0.5, exit: 0.3 },
};
/** Version 1.5: whose words are in src/content/further.*.ts (three excuses, a note, a name) and not in strings.ts. */
export const WORDED: ObstacleId[] = ['mattress', 'football', 'puddle', 'cyclist', 'yawn', 'hose', 'parrot', 'cement', 'newspaper', 'gate', 'pram', 'trolley', 'crossing', 'seesaw', 'flowers', 'sofa', 'watchman', 'lead', 'squeak', 'mower', 'letterbox', 'leaves', 'kite', 'cure', 'duckling', 'photo', 'geese', 'bucket', 'scooters', 'blower', 'stairs', 'garage', 'drone', 'bus', 'otherhik', 'paperboy', 'steam', 'swing', 'gnomes', 'fog', 'walkway', 'carpet', 'plank', 'bubble', 'band', 'fountain', 'castle', 'feather', 'revolving', 'springs'];
/** Band B, from 1050 m. What the house or the artist says about one of these is written on the pavement when he has got past it, or on to it, once in a walk. */
export const BAND_B: ObstacleId[] = ['gate', 'pram', 'trolley', 'crossing', 'seesaw', 'flowers', 'sofa', 'watchman', 'lead', 'geese', 'bucket', 'scooters', 'garage', 'drone', 'bus', 'otherhik', 'paperboy', 'steam', 'swing', 'gnomes', 'fog'];
/** What of the further things is announced at the right edge, and so many seconds before it is seen (COMING). */
export const COMING_FAR: Partial<Record<ObstacleId, number>> = {};
/**
 * Band C, 1500 to 1730 m (things-100.md, 31 to 38). Each is added to the lists above here, so that the bands do not write in each other's lines.
 * A car with an alarm, parked beside the way. A hic as loud as startles a lamp post, less than `hears` metres in front of it, sets it off: for `lasts` seconds his own hiccups (the one that comes by itself, an aftershock,
 * the one a dog sets off) are `times` as high. What he lets go himself is as it always is: pass quietly, or hold on. The way-finder is never loud where the car can hear. `shame`: seconds afterwards, for the eye.
 */
export const ALARM = { hears: 4, lasts: 4, times: 2, shame: 0.6 };
/**
 * A beach ball that bounces towards him, as somebody running does, at `speed`. High, low, high, low: `high` and `low` metres of air under it at the top of a bounce, and it falls at `g`, slowly.
 * It is at the top of one of the two when it gets to him, the high one or the low one (Thing.tall): walk under the high one, hop the low one. The bounce is counted in the metres between them (at `pace` metres a second),
 * so that nothing he does changes which it will be. `top`: what a hop over the low one has to clear. The first one that he ever meets is low.
 */
export const BALL = { speed: 0.8, startsAt: 8.6, pace: 5.5, high: 1.75, low: 0.28, g: 9, top: 0.92 };
/**
 * The boom of a level crossing. It begins its round when his toes are `wakes` metres from the post: `up` seconds up, the last `warn` of them with its bell going, `moves` seconds on its way down, `down` seconds down, and up again.
 * The round is counted in the metres that he walks, `pace` of them to a second, so that it is the same for everybody. `beats`: where in it the boom begins, so that it is either down for all the time that he is under it, or up. Down, he ducks (`thick`: a boom); up, he walks, and whoever jumps then may meet it on its way to the sky.
 * `post`: metres from its front edge to where the boom begins; `clear`: so near the post nothing of it counts. `lean`: how far up it goes, radians.
 */
export const BOOM = { wakes: 7, pace: 4.65, up: 1.7, warn: 0.5, moves: 0.3, down: 1.4, beats: { down: 1.0, up: 2.5 }, post: 0.15, clear: 0.15, long: 2.5, thick: 0.14, lean: 1.36 };
/**
 * A garden trampoline, and a garden shed right behind it. Come down on it, and it throws him `throws` metres up, whatever he does with his thumb: over the shed. Walk into it and he falls over it; jump over it and there is the shed,
 * from `shed` to `ends` metres behind its front edge, `wall` metres high at its sides and `roof` in the middle. When it has thrown him, neither is in his way any more. `rings`: seconds that it rings, for the eye.
 */
export const TRAMPOLINE = { throws: 4, shed: 2.6, ends: 4.3, wall: 1.66, roof: 2.3, drawn: 2.0, rings: 0.7 };
/**
 * Three balloons tied to a railing. Whoever is in the air within reach of the knot (`knot` metres behind the front edge, `y` up; on his feet he cannot reach it) has them, and from the top of that hop on he comes down `slower` times slower.
 * When his feet touch they are off, in `away` seconds. Nothing of them is in his way. Once he knows them they also stand right in front of a hole `hole` metres wide: a small hop at the balloons carries him over it, and so does the longest hiccup there is without them.
 */
export const BALLOONS = { knot: 0.12, y: 1.5, slower: 3, away: 1.1, hole: 3.2 };
/**
 * Night 4: the underpass, `long` metres of it. A hiccup that comes out down there (his own, or one that he lets go) comes back: `after` seconds later a second one comes by itself, `height` metres high; if he is still in the air then,
 * as soon as his feet touch. A finger that comes down before that swallows it, and an echo has no echo. The way-finder plans both hops of each. What stands in there is only `made` of what everybody knows, one thing at a time, and at least `end` metres before a gate.
 */
export const UNDERPASS = { long: 16, after: 0.8, height: 0.5, end: 4, made: ['kerb', 'bin', 'lamp', 'cone'] as ObstacleId[] };
/**
 * A neighbour hands him her two shopping bags as he goes by: nobody says no to her. Until her door, `far` metres on, every hiccup of his is `part` as high as it would be, his own and those that he lets go.
 * What stands in that piece of street can be got past like that, and is one thing at a time: `made`. All of it is behind him `end` metres before a gate. `heavy`: seconds that they pull at him after a hiccup, for the eye.
 */
export const BAGS = { far: 30, part: 0.5, end: 4, heavy: 0.4, thanks: 0.8, made: ['kerb', 'lamp', 'bikes', 'washing', 'hammock', 'hose', 'puddle'] as ObstacleId[] };
/**
 * Scaffolding: two pavements for a stretch, and a plank that leads up, `ramp` metres long, to a deck `h` metres above the street. Whoever comes to the foot of the plank walks up it; whoever has his knees bent there goes under.
 * Everything up there is as on the street, only higher: what stands on the deck (Thing.level 'up', `up` metres on) is in nobody's way below, and the other way round (`low`). Below, the deck is so low that a hiccup of any kind gets him no higher
 * than `under` metres, and the planks jump. The way-finder proves both roads. `gives`: seconds that the planks give under him, for the eye.
 */
export const SCAFFOLD = { ramp: 1.6, h: 1.5, under: 0.5, up: 6, low: 5, gives: 0.4 };
/** Who moves by themselves: so many metres a second towards him, from when they are so many metres in front of him. */
export const RUNS: Partial<Record<ObstacleId, { speed: number; startsAt: number }>> = { jogger: JOGGER, lead: JOGGER, beachball: BALL, otherhik: JOGGER, band: JOGGER };
PAIR_GAP['balloons+undrawn'] = 0.1;
Object.assign(FRESH, {
  underpass: { from: 1500, first: 'underpass' },
  trampoline: { from: 1540, first: 'trampoline' },
  alarm: { from: 1570, first: 'alarm' },
  boom: { from: 1600, first: 'boom' },
  beachball: { from: 1630, first: 'beachball' },
  bags: { from: 1660, first: 'bags' },
  scaffold: { from: 1700, first: 'scaffold' },
  balloons: { from: 1730, first: 'balloons', then: ['balloons+undrawn'] },
} satisfies Partial<Record<ObstacleId, Fresh>>);
HARMLESS.push('scaffold', 'alarm', 'balloons', 'underpass', 'bags'); SOFT.push('scaffold', 'alarm', 'balloons', 'underpass', 'bags'); NOBODYS.push('underpass', 'bags'); WORDED.push('scaffold', 'alarm', 'balloons', 'underpass', 'bags', 'beachball', 'boom', 'trampoline');
COMING_FAR.beachball = 0.5;
Object.assign(ROOM, {
  alarm: { entry: 0.3, exit: 0.3, lead: 4 }, // in front of it: as far as it hears
  beachball: { entry: 0.75, exit: 0.5 },
  balloons: { entry: 0.5, exit: 0.3, trail: 4 }, // behind them: where he comes down if he has taken them in a small hop
  underpass: { entry: 0.2, exit: 0.3 },
  bags: { entry: 0.3, exit: 0.3 },
  scaffold: { entry: 0.6, exit: 0.4 },
  boom: { entry: 0.3, exit: 0.5 }, // no single hop is asked for
  trampoline: { entry: 0.7, exit: 1.35 }, // behind it: until he is down again
} satisfies typeof ROOM);
Object.assign(FRESH, { // band C, from 1760 m: after the ones above, because the first meetings come in this order
  duckling: { from: 1760, first: 'duckling' },
  bucket: { from: 1790, first: 'bucket' },
  blower: { from: 1820, first: 'blower', then: ['blower+undrawn'] },
  stairs: { from: 1850, first: 'stairs' },
  photo: { from: 1880, first: 'photo' },
  geese: { from: 1910, first: 'geese' },
  scooters: { from: 1950, first: 'scooters+scooters+scooters' },
} satisfies Partial<Record<ObstacleId, Fresh>>);
Object.assign(FRESH, {
  // band D, from 2050 m. The two long ones first: where there is room for one of them, it comes before the others
  fog: { from: 2350, first: 'fog' },
  drone: { from: 2450, first: 'drone' },
  paperboy: { from: 2050, first: 'paperboy+paperboy+paperboy', then: ['paperboy+paperboy+paperboy+paperboy'] },
  steam: { from: 2100, first: 'steam' },
  swing: { from: 2150, first: 'swing', then: ['swing+undrawn'] },
  garage: { from: 2200, first: 'garage' },
  gnomes: { from: 2250, first: 'gnomes' },
  otherhik: { from: 2300, first: 'otherhik', then: ['otherhik+bin'] },
  bus: { from: 2400, first: 'bus' },
} satisfies Partial<Record<ObstacleId, Fresh>>);
/**
 * Band I, 4000 to 4950 m, for masters (things-100.md, 81 to 90). Added to the lists above here, so that the bands do not write in each other's lines. Their numbers are at the end of this file, their rules in far-i.ts.
 */
const BAND_I = {
  marathon: { from: 4000, first: 'marathon+marathon+marathon+marathon+marathon+marathon' },
  arcade: { from: 4150, first: 'arcade' },
  zebra: { from: 4250, first: 'zebra' },
  neon: { from: 4350, first: 'neon' },
  musician: { from: 4450, first: 'musician' },
  gum: { from: 4550, first: 'gum' },
  owl: { from: 4650, first: 'owl' },
  cold: { from: 4750, first: 'cold' },
  scarecrow: { from: 4850, first: 'scarecrow' },
  queue: { from: 4950, first: 'queue' },
} satisfies Partial<Record<ObstacleId, Fresh>>;
Object.assign(FRESH, BAND_I); WORDED.push(...Object.keys(BAND_I) as ObstacleId[]);
{ const never: ObstacleId[] = ['arcade', 'musician', 'gum', 'owl', 'cold', 'scarecrow', 'queue'], nobody: ObstacleId[] = ['arcade', 'musician', 'owl', 'cold', 'scarecrow']; HARMLESS.push(...never); SOFT.push(...never, 'zebra'); NOBODYS.push(...nobody); }
Object.assign(ROOM, {
  musician: { entry: 0.3, exit: 0.3 },
  zebra: { entry: 0.2, exit: 0.35, lead: 2.4 }, // in front of it: as far as it hears, and a moment
  gum: { entry: 0.3, exit: 0.4 },
  marathon: { entry: 0.9, exit: 0.7 },
  arcade: { entry: 0.2, exit: 0.8 }, // behind its mouth: until he is up on the ceiling
  neon: { entry: 0.75, exit: 0.45 },
  queue: { entry: 1.1, exit: 0.4 }, // before it: the longest hold there is
  owl: { entry: 0.45, exit: 0.3, lead: 3.4 }, // in front of it: as far as its hoot reaches
  cold: { entry: 0.4, exit: 0.1 },
  scarecrow: { entry: 0.3, exit: 0.3 },
} satisfies typeof ROOM);
/**
 * Band G, 3000 to 3500 m (things-100.md, 66 to 73): for masters. Each is added to the lists above here.
 * A snail. It comes up from behind (`from` metres behind his heels when his toes are at its mark), goes past at `speed`, a third faster than he walks out there, and that is all. A hiccup less than `near` metres from it and it is
 * in its shell for `shy` seconds; the shell goes on.
 */
export const SNAIL = { from: 1.3, speed: 6.2, near: 1.1, shy: 0.9 };
/**
 * A wedding in the street. One long table stands along the pavement, and a stool in front of it is the step up: whoever comes there runs along the top, `table` metres up, and everything is as on the pavement, only higher (his height, b.y, is counted from what
 * he runs on: raise() in far-g.ts, for the eye). On the last `cake.w` metres stands the cake, `cake.hi` metres higher than the table: hop it. Behind it he comes down to the street, `off` metres of the way, while he is still in the air. `stool`: how high, from where to where.
 */
export const WEDDING = { table: 0.8, from: 0.7, stool: [0.42, 0.05, 0.55] as const, cake: { at: 5.6, w: 0.9, hi: 1.1 }, off: 1.2, rice: 4.5, falls: 0.9 };
/**
 * Yesterday's Hik. A pale one walks ahead, `sees` metres in front of his toes when he sets off, and falls: exactly where the last walk ended (Progress.last), if that is between `reach[0]` and `reach[1]` metres from where he stands; otherwise `else` metres on.
 * His pace is such that he is down when Hik is still `before` metres behind him. The street does not know where that is: nothing of him is in anybody's way. Once he has been met he is also there wherever the last walk ended this far out,
 * and stands `sets` metres before it. `trips`: metres before the place at which he stumbles; `sits`: seconds that he takes to be down.
 */
export const YESTERDAY = { sees: 5.4, reach: [1.5, 12] as const, else: 4, before: 2.6, sets: 5, trips: 0.7, sits: 0.4, fades: [0.9, 2.2] as const };
/**
 * A neighbour with a torch, because he heard something. The light sweeps the pavement in front of him, and when Hik is `from` metres away it is on him, and goes with him until he is `to` metres away. In the light he walks normally: his feet on the pavement, and
 * no hiccup, of any kind. A finger down keeps it in. Whoever hiccups in the light, or is in the air when it finds him, has been seen, and that is the end. The light can be seen for more than a second before it finds him. `edge`: metres at either end of it that do not count.
 */
export const TORCH = { from: 4.2, to: 0.7, edge: 0.1, sweeps: 1.7, turns: 1.1 };
/**
 * A crystal shop. A hiccup as loud as startles a lamp post (a hold of half a second), with his toes less than `hears` metres from the place where the shopkeeper would stand, breaks a piece in the window. When his feet are down again the shopkeeper comes out, in `comes` seconds,
 * and stands in the way, as tall as the jogger: hop him. But only if there are still `room` metres left then, enough for a hold and a hop; otherwise he only shouts from the door. Smaller hiccups break nothing, and the pavement is free. `spare`: so many metres beyond its hearing the way-finder
 * is not loud either. It is announced at the edge before anybody can be too loud for it (COMING_FAR). `trembles`: seconds of holding after which every piece in the window rings: that is the moment to let go.
 */
export const CRYSTAL = { hears: 10.5, spare: 0.3, room: 4.2, comes: 0.5, trembles: 0.5, stands: 2.21 };
/**
 * A drawbridge: two halves over a canal, drawn back on their chains when a boat comes, so that there is open water in the middle, up to `most` metres of it. It goes its round by the metres that he walks, `pace` of them to a second (so that it is the same for everybody), from when he is
 * `wakes` metres from the bank: `shut` seconds shut, `moves` seconds opening, `wide` seconds open, `moves` seconds closing. Its bell rings for the last `warns` seconds of being shut. `beats`: where in that it begins, so that when he is at the middle of it it is closing and narrow, wide open,
 * opening, or shut. The middle of his feet counts, as for any hole. The halves tip up a little as they go, `rise` metres for a metre of water: only for the eye.
 */
export const DRAWBRIDGE = { wakes: 9, pace: 4.7, shut: 0.9, moves: 0.6, wide: 0.5, warns: 0.45, most: 2.4, middle: 2.3, half: 2.36, rise: 0.12, beats: [2.55, 1.95, 1.4, 0.65] as const };
/**
 * Molehills, one after another under his feet: `at` are their middles, metres from the front of the first. Each comes up when the middle of his feet is over it (the pavement cracks from `cracks` metres before that). If his feet are on the pavement then, the mole's helmet, `top` metres up, throws him `up` metres higher, and he comes down
 * on the next one just as that comes up; the last one throws him `throws` metres. Nothing that he does with his thumb changes it. Whoever is in the air because he has hiccuped is over it, and it lifts nobody; the next one may. So: stay on your feet, and ride. Once he knows them there may be missing pavement behind the last one, `hole` metres of it:
 * the ride goes over it, and so does the longest hiccup there is. `stays`: seconds that a mole looks after him before it goes down again.
 */
export const MOLES = { at: [0.35, 2.65, 4.47, 6.3] as readonly number[], top: 0.6, up: 0.45, throws: 2.6, cracks: 2.1, hole: 3.6, stays: 1.1, wide: 0.7 };
PAIR_GAP['moles+undrawn'] = 0.065;
/**
 * A street-sweeping machine. When his toes are at its mark it comes up from behind, and for `long` metres it drives right behind him, as fast as he walks and as wide as the pavement. A kerb that he trips over is trouble then: the machine has him, for `washes` seconds, and he comes out at the back `on` metres further on, clean, and without his hat,
 * which the post brings after a while. It is a wash and not a fall. Nothing that he gets to in the meantime is in his way (`dry`: seconds afterwards for which that is so). What stands in that piece of street is only `made` of what everybody knows, one thing at a time, and all of it is behind him before a gate; so the way-finder, which never trips,
 * needs to know nothing about it. The picture shows more of the street behind him while it is there. `far`, `close`: metres from its back end to his feet when it turns up, and when it is right behind him; `comes`, `goes`: metres a second.
 */
export const SWEEPER = { long: 30, washes: 1.3, on: 2.4, dry: 0.9, made: ['kerb', 'kerb', 'bin', 'lamp', 'cone'] as ObstacleId[], far: 7, close: 3.95, belly: 1.05, comes: 2, goes: 4, high: 0.5 };
Object.assign(FRESH, {
  wedding: { from: 3000, first: 'wedding' },
  crystal: { from: 3080, first: 'crystal' },
  sweeper: { from: 3150, first: 'sweeper' },
  drawbridge: { from: 3220, first: 'drawbridge' },
  snail: { from: 3290, first: 'snail' },
  torch: { from: 3360, first: 'torch' },
  yesterday: { from: 3430, first: 'yesterday' },
  moles: { from: 3500, first: 'moles', then: ['moles+undrawn'] },
} satisfies Partial<Record<ObstacleId, Fresh>>);
Object.assign(ROOM, {
  snail: { entry: 0.2, exit: 0.4 },
  sweeper: { entry: 0.2, exit: 0.4 },
  moles: { entry: 0.5, exit: 1.25 },
  drawbridge: { entry: 0.5, exit: 0.4, trail: 0.6 },
  crystal: { entry: 0.5, exit: 0.5, lead: 2.4 },
  torch: { entry: 0.35, exit: 0.3, lead: 4.2 },
  yesterday: { entry: 0.3, exit: 0.3, trail: 4.5 },
  wedding: { entry: 0.5, exit: 0.6, trail: 1.2 },
} satisfies typeof ROOM);
/** Band G: what never ends a walk, what he never bumps into, what is in nobody's way. */
for (const id of ['sweeper', 'yesterday', 'snail'] as ObstacleId[]) { HARMLESS.push(id); SOFT.push(id); NOBODYS.push(id); }
SOFT.push('torch'); COMING_FAR.torch = 0.9; COMING_FAR.crystal = 1.5; HARMLESS.push('moles'); SOFT.push('moles'); WORDED.push('sweeper', 'moles', 'drawbridge', 'crystal', 'torch', 'yesterday', 'wedding', 'snail');
/** Band H, 3570 to 3990 m (things 74 to 80), for masters. The rest of their numbers are at the end of this file. */
export const BAND_H: Partial<Record<ObstacleId, Fresh>> = {
  drum: { from: 3570, first: 'drum' },
  wind: { from: 3640, first: 'wind' },
  roofs: { from: 3710, first: 'roofs' },
  followers: { from: 3780, first: 'followers' },
  icecream: { from: 3850, first: 'icecream' },
  skates: { from: 3920, first: 'skates' },
  film: { from: 3990, first: 'film' },
};
Object.assign(FRESH, BAND_H);
/**
 * Version 1.12: the distances above are the order in which they come. Most people walk 100 to 600 m, so that is where half of them are met, the first at 120 m. The others are for those who are good at it, and who should always have something new before them (Majid, 24 and 29 December): one after the other, all the way out to 4950 m.
 * They come one at a time, and after each of them the street says one of its quick sentences: something new, something to do. tests/near.test.ts. The tests of how each thing works stand where they were written, at the old distances (tests/places.ts).
 */
export const nearer = (from: number): number => Math.round(from <= 1950 ? 120 + (from - 550) * 0.343 : 600 + (from - 1950) * 1.45);
if (!(globalThis as { OLD_PLACES?: boolean }).OLD_PLACES) {
  Object.assign(NEW, { sooner: 60, never: 110, chosen: 0.45, most: 8, running: 1 }); PHRASE.chance = 0.9;
  for (const f of Object.values(FRESH)) f.from = nearer(f.from);
  FRESH.hose!.from = 1000; // at 225 m a quarter of the newcomers fell over it
}
/**
 * Band J, from 5100 m on (things-100.md, 91 to 100): for whoever gets that far, a new one every 150 to 300 m. These are the metres themselves; nothing moves them nearer. Their rules are in far-j.ts.
 */
const BAND_J = {
  statue: { from: 5100, first: 'statue' },
  lampsabed: { from: 5250, first: 'lampsabed' },
  moon: { from: 5400, first: 'moon' },
  hand: { from: 5600, first: 'hand' },
  joggerwalks: { from: 5800, first: 'joggerwalks' },
  everything: { from: 6000, first: 'everything+everything+everything' },
  preben: { from: 6250, first: 'preben' },
  desk: { from: 6500, first: 'desk' },
  eraser: { from: 6750, first: 'eraser' },
  house: { from: 7000, first: 'house' },
} satisfies Partial<Record<ObstacleId, Fresh>>;
Object.assign(FRESH, BAND_J); WORDED.push(...Object.keys(BAND_J) as ObstacleId[]);
{ const never: ObstacleId[] = ['eraser', 'joggerwalks', 'house']; HARMLESS.push(...never); SOFT.push(...never); NOBODYS.push(...never); }
Object.assign(ROOM, { eraser: { entry: 0.3, exit: 0.3 }, joggerwalks: { entry: 0.3, exit: 0.3 }, house: { entry: 0.3, exit: 0.3 } } satisfies typeof ROOM);
/** The eraser: seconds until it is at his heels (and to fall behind again), how long it stays there, and how far behind him its edge is then, and at first. */
export const ERASER = { comes: 1.6, stays: 2.4, near: 0.5, far: 4 };
/** The jogger walks, and the house with its suitcase leaves: from so many metres before him, so fast, the other way. */
export const JOGGERWALKS = { sees: 9, speed: 0.9 }, SUITCASE = { sees: 10, speed: 1.6 };
/** Preben hears him from so far, and is half round when Hik is under his hammock. */
export const PREBEN = { hears: 6 };
export const FRESH_IDS = Object.keys(FRESH) as ObstacleId[];
/** A cat asleep on the pavement, and behind it a bin or a cone. A hic as loud as startles a lamp post, less than `hears` metres in front of it, and it is off: up in `wakes` seconds, ahead at `speed`, and it knocks what stands behind it flat in `falls` seconds. If nothing is there it sits down after `runs` metres. */
/** A dog behind a fence. It barks when his front is `barks` metres from it, and the bark sets off his own hiccup at once (in the air: when his feet touch), unless he is holding. It shows itself for `shows` seconds. With a lamp post right behind it, that hiccup goes into the lamp: hold while passing. */
export const DOG = { held: 0.35, /* seconds more behind the lamp post that stands right behind it: he has held it in since before the bark, so his hop out from under the lamp is a long one */ barks: 2, shows: 0.8, entry: 0.3, exit: 0.15 };
/** Pigeons on the pavement. Any hic less than `hears` metres in front of them sends them up. If he gets there without one, they go up with his hat: one of them waits with it `ahead` metres on, `y` metres up, and he can jump for it as for a glass of water. It flies there in `flies` seconds. If he walks under it, it tries again further on, `tries` times in all, and then lets go. It is back on his head in `back` seconds. `clear`: so far from anything that hangs. */
export const PIGEONS = { hears: 5, ahead: 6.5, y: 2.1, flies: 0.7, tries: 3, back: 0.3, clear: 2.5, entry: 0.3, exit: 0.1 };
/** A skateboard. It carries him `ride` seconds at his own pace. `landed`: so soon after a landing he came down on it, and stands the right way round. What it bowls over, and what does not count. When he is off, it rolls on at `rolls` metres a second faster than he walks, for `stops` seconds. `says`: so many bowled over are worth a word. */
export const SKATE = { ride: 2.5, landed: 0.1, bowls: ['bin', 'cone'] as ObstacleId[], ignores: ['kerb'] as ObstacleId[], rolls: 3, stops: 1.2, says: 2 };
/** A lawn sprinkler. It begins when his front is `wakes` metres away, so that its round is the same for whoever walks at his pace; then `on` seconds of water on the pavement and `off` seconds of none. Wet, and on his feet, he slips. `beats`: at how many moments of the round it can begin. */
export const SPRINKLER = { wakes: 7, on: 1, off: 1, beats: 8 };
/**
 * Version 1.5, a mattress on the pavement. Nothing of it ends a walk. Come down on it (the middle of his feet, on his way down) and he lies `lies` seconds where he landed, his feet never nearer than `edge` to its front and `head` to its back,
 * and his next own hiccup is skipped: the one after comes two waits after he is up. Walk into it and he lies on it too, on his face, his feet `in` metres in, and nothing is skipped.
 * A hiccup that he lets go lying down comes out when he is on his feet. `sinks`: how deep he lies.
 */
export const MATTRESS = { lies: 0.5, edge: 0.1, head: 1.15, in: 0.1, sinks: 0.1, falls: 0.12 };
/**
 * Version 1.5, wet cement. While the middle of his feet is in it, and on it, he walks at `slow` of his pace: 2 m of it cost him nearly half a second. Nothing of it ends a walk. The way-finder hops it clean, as it hops a hole.
 * Every `stride` metres he leaves a footprint, and the last `most` of them are kept in the save (memory.cement): every piece of wet cement on every later walk has them in it.
 */
export const CEMENT = { slow: 0.5, stride: 0.42, most: 10 };
/**
 * Version 1.5, yesterday's newspaper. The wind brings it at `speed`, `y` metres up, and where his toes are at its mark it lands on his face: for `blind` seconds the street ahead of him cannot be seen.
 * Any hic of his blows it off at once. If his knees are bent when it comes, it goes over him. Nothing of it ends a walk, and the street leaves the time that he is blind empty, and `clear` seconds after it. `off`, `in`: seconds that it takes to go and to come, for the eye.
 */
export const NEWS = { speed: 3, y: 1.2, blind: 1, clear: 0.35, off: 0.35, in: 0.08 };
/**
 * Version 1.5, a parrot in a window. It says the jogger's word, with her sign at the edge of the picture and as long before it can be seen as she is heard. Nobody comes. Nothing of it is in anybody's way,
 * and whoever jumps has jumped. `says`: seconds that it takes to say it, and to be pleased with itself. `h`: metres from the pavement to the sill.
 */
export const PARROT = { says: 1.6, h: 1.9 };
/**
 * Version 1.5, a garden hose across the pavement. It lies flat, and flat it is nothing. When his toes are `from` metres from the tap it twitches for `tell` seconds, and then somebody pulls: for `tight` seconds
 * it is a line at shin height, from the tap to the peg, and whoever has a foot under it then falls over it. Then it lies flat again. At his pace it is tight a moment before he is there and slack before he is across:
 * a small hop when it twitches. `slack`: seconds that it takes to lie down again, for the eye.
 */
export const HOSE = { from: 3, tell: 0.55, tight: 0.4, slack: 0.15 };
/**
 * Version 1.5, the yawning neighbour. He stands at his gate, beside the way. When his toes are `from` metres from him the neighbour breathes in, and `tell` seconds later the yawn is catching:
 * for `lasts` seconds he cannot hiccup at all. His own does not come, one that was waiting for his feet is swallowed, and a finger only bends his knees: it loads nothing until the yawn is over.
 * After it his own hic is a whole wait away. What is already in the air stays in the air. The way-finder plans no hiccup in that time: jump before the yawn, or plan to walk. `whole`: seconds that the neighbour's yawn takes to look at.
 */
export const YAWN = { from: 3.5, tell: 0.5, lasts: 1.5, whole: 1.43, comes: 0.2 };
/**
 * Version 1.5, a cyclist from behind. Her mark is on the street; when his toes are at it she rings, `behind` him and out of the picture, and `before` seconds later her front wheel is at his heels.
 * She is `faster` than he is by so many metres a second, whatever he does, so she is past him (1.75 m of her, and 0.5 m of him) 0.375 s after that. `before` is as long as it is so that whoever was holding one in when she rang has the time to hear her, let go and come down again.
 * Whoever is more than `low` off the pavement while she is beside him meets the bicycle, and that is the end of the walk; she wobbles for `wobbles` seconds and rides on. The right thing to do is nothing:
 * his own hic, if it is due just then, has to be held in. The way-finder asks for no touch sooner than `notice` seconds after the bell. `rings`: seconds that the bell is seen. `waves`: and her hand, when she is past.
 */
export const CYCLIST = { before: 1.6, faster: 6, low: 0.1, notice: 0.45, rings: 0.7, wobbles: 0.8, waves: 1.2 };
/**
 * Version 1.5, a puddle. Walking through it is nothing. If the middle of his feet comes down in it he slides `slide` metres further, in `time` seconds, on top of his walking; a hic of any kind ends the slide.
 * The way-finder never comes down in one. Once he knows it, it lies `bin+puddle` behind a bin, where a hop over the bin wants to end: count the slide into the jump. `splash`: seconds that the water is in the air.
 */
export const PUDDLE = { slide: 1.5, time: 0.35, splash: 0.5 };
/**
 * Version 1.5, a football. A child stands on a garden wall. When his toes are `from` metres from the wall the leg goes back for `tell` seconds, and then the ball comes at him: from `foot` metres into the wall piece and `y` up,
 * at `speed`, rising at `up` and falling at `falls`, so that it is at the height of a head in a small hop when it gets to him. If he is in the air and any of him is at its height, he has headed it: it flies back
 * into the garden (`back`: metres a second along and up, and it `drops` behind the wall) and the child cheers for `cheers` seconds. On his feet it goes over his hat. Missing costs nothing. `r`: half the ball. `gone`: seconds until nobody sees it any more.
 */
export const FOOTBALL = { from: 5, tell: 0.45, foot: 0.12, y: 1.07, speed: 4.5, up: 1.3, falls: 4, r: 0.11, back: [2.6, 4.4] as const, drops: 12, cheers: 1.6, through: 0.3, gone: 1 };
/**
 * Band B. A gate across the pavement, shut and too tall. It listens: a hic as loud as startles a lamp post (a hold of `hold` s or more), with his front less than `hears` metres from it, and it swings open in `opens` seconds;
 * from then on he walks through. Anything smaller it shrugs off (`shrugs` seconds of that), and whoever gets there while it is shut walks into it. `shows`: for so long a hiccup is seen arriving in its horn.
 * `spare`: the way-finder wants the hic this many metres inside its hearing. It is announced, because the last moment to press is `hold` + `opens` before he is there.
 */
export const GATE = { hears: 6, opens: 0.4, hold: 0.5, spare: 0.3, shows: 0.5, shrugs: 0.8, entry: 1.25, exit: 0.1 };
/**
 * A pram with a baby asleep in it, at the edge of the pavement: nothing of it is in his way. From `hears` metres in front of it until he is past it, a hic as loud as startles a lamp post wakes the baby,
 * and then every window opens: that is the end of the walk, and nobody is hurt. One of `stirs` metres or more only makes it turn over (`turns` seconds). His own hiccups are small enough.
 * Once he knows it, a bin may stand behind it: hold it in beside the baby, and let go when he is past. `quiet`: seconds of street kept free before its hearing begins, so that nothing has to be shouted over there.
 */
export const PRAM = { hears: 5, stirs: 1.2, turns: 1.1, wakes: 0.5, quiet: 0.25, exit: 0.1 };
/**
 * A shopping trolley that somebody left. To walk into it is to walk into a bin, and a hop takes him over it like one. Whoever comes down in it rides: it rolls with him for `ride` seconds at his own pace,
 * his own hiccups rest, and nothing that hangs can touch him, because he sits low. Bins and cones go over as under a skateboard; everything else is as on foot, and a hic takes him out of it at the height he held.
 * At the next kerb, or when its time is up, it stands on its nose (`tips` seconds of that) and puts him down on his feet, rested. Never under something that hangs, or less than `clear` metres in front of it: it rolls on until he is out.
 * When a hic took him out it rolls on by itself, `rolls` metres a second faster than he walks, for `stops` seconds.
 */
export const TROLLEY = { ride: 3, clear: 2.2, tips: 0.45, rolls: 2.5, stops: 1 };
/**
 * A pedestrian light beside a drive. Its round begins when his front is `wakes` metres from the post, at one of `beats` moments, so that it is the same for whoever walks at his pace: `green` seconds of green man,
 * the last `warns` of them flashing, then `red` seconds of red man. `comes` seconds after the red man a car stands across the pavement, its bonnet from `at` metres behind the post, `wide` metres wide, as high as SIZE.crossing:
 * solid until the green man is back, when it backs away in `backs` seconds. On green he walks through; on red he hops the bonnet. The flashing and the car's coming together are long enough
 * that a green man who is not flashing when he has to decide is still safe when he is through. The way-finder counts the whole of red as shut.
 */
export const CROSSING = { wakes: 8, green: 2.1, warns: 1, red: 1.6, comes: 0.4, backs: 0.25, at: 0.55, wide: 1.5, beats: 8 };
/**
 * A seesaw along the pavement: its near end is up, as high as SIZE.seesaw, and a bin stands on its far end, which is on the ground. It is too long to hop and cannot be walked into: he comes down on the near end,
 * the first `near` metres of it (a whole foot on the edge counts, as in a row of bins). Then the plank goes over in `tips` seconds, the bin is thrown ahead and out of the picture (`flies` seconds to look at),
 * and the plank throws him on like any lid, over the rest of itself. `entry`, `exit`: seconds of street that it needs before and after.
 */
export const SEESAW = { near: 0.9, tips: 0.15, flies: 1, entry: 0.8, exit: 0.35 };
/**
 * A flower bed at the edge of the pavement: nothing of it is in his way. When the middle of his feet is `at` metres along it, the pollen has him: he sneezes, and the sneeze throws him `back` metres backwards, at once,
 * on his feet or in the air (a hop that is in the air there comes down so much shorter). Once for each bed. From `warns` metres before that place the flowers lean his way and let go a yellow cloud; `lies` seconds they lie flat afterwards.
 * Whatever stops him a moment after a sneeze, he blames the flowers (NEW.blames). The way-finder knows where he is thrown back (Pace), so every street with them is proved; once he knows them, a bin may stand right behind the bed.
 */
export const FLOWERS = { at: 1, back: 0.5, warns: 2.6, lies: 0.8, entry: 0.3, exit: 0.1 };
/**
 * A night watchman asleep beside his barrier, a pole lying low across the pavement (SIZE.watchman): a long hop takes him over the lot. Any hic with his front less than `hears` metres from it wakes the man:
 * he starts awake (`wakes` seconds), waits until the gentleman has his feet on the pavement, and lifts the pole in `lifts` seconds, as high as he can: its underside at `under`, its top at `over`. Then it hangs, and he ducks under it.
 * He never finishes lifting while somebody is at the pole: what is down when he gets there stays down until he is past. The way-finder wants to know which it will be, also when a thumb was 0.05 s off, or goes another way.
 */
export const WATCHMAN = { hears: 6, spare: 0.3, wakes: 0.1, lifts: 0.3, under: 0.75, over: 0.95 }; // spare: so many metres either side of the edge of his hearing, the way-finder does not know whether a hic woke him
/**
 * Two removal men with a sofa, having a rest. Too long to hop and not to be walked into: he comes down on it from above (a whole foot on its edge counts), and sits. Then they carry him: `carry` seconds at his own pace,
 * his hiccups rest, and whatever stands in the way steps aside for a sofa. When they put it down it throws him on like a lid, over the front man. A hic of his own takes him off it sooner.
 * `entry`, `exit`: seconds of street that it needs before and after; it is announced, because it wants a good hold.
 */
export const SOFA = { carry: 2, entry: 1, exit: 2.9 };
/**
 * The jogger with a dog on a lead. They come towards him at her pace (JOGGER) and are one thing from the dog's nose to her back: the dog `long` metres of it and `dog` high, the lead from its collar (`collar` metres along,
 * `low` high) up to her hand (`hand`, `high`), and she from `gap` on, as high as SIZE.lead. The lead is as solid as they are, so there is no standing between them: one long hiccup over all of it.
 * `sees`: so many metres in front of him the dog begins to pull, in `pulls` seconds. `glad`: seconds that it looks up after whoever went over.
 */
export const LEAD = { long: 0.75, dog: 0.42, collar: 0.2, low: 0.3, hand: 1.7, high: 0.72, gap: 1.6, sees: 4.5, pulls: 0.25, glad: 1 };
/** Whoever has met one of these sees nothing for a second. The street behind it is never drawn closer together, as it is behind anything else towards a door: what comes next is seen 0.45 s before it asks for anything. */
export const BLINDS: ObstacleId[] = ['newspaper', 'leaves'];
/** Band D: and these throw him so far that the street behind them is not drawn closer together either. */
export const THROWS: ObstacleId[] = ['steam', 'swing', 'garage'];
/** Band F, from 2500 m (core/far-f.ts, core/belts.ts, tests/far-f.test.ts). The house has a word about each, once in a walk, when he has got past it, or on to it. */
export const BAND_F: ObstacleId[] = ['bubble', 'band', 'castle', 'carpet', 'feather', 'plank', 'revolving', 'fountain', 'springs', 'walkway'];
/** Only the middle of his feet counts for these. */
export const UNDERFOOT: ObstacleId[] = ['carpet', 'plank', 'bubble'];
/**
 * A moving walkway, laid along the pavement. For as long as the middle of his feet is over it he is `fast` times as fast, on his feet or in the air: everything behind it comes sooner, and a hiccup goes further.
 * Nothing of it is in his way. Once he knows it, a bin may stand 0.6 s behind it. `high`: metres that he stands above the pavement, for the eye.
 */
export const WALKWAY = { fast: 1.5, high: 0.12 };
/**
 * A red carpet, 12 m of it, that unrolls towards him: its roll comes past the far end of the picture and is at his toes `ends` metres before he is on it (from `starts` metres on, for the eye only).
 * For as long as the middle of his feet is over it and they are on it, his own hiccups rest, those of a kerb too: the next one of his own is a whole wait after he has left it. A finger does what it always does.
 */
export const CARPET = { starts: 9, ends: 1.2 };
/**
 * The pavement is dug up, and one plank lies over the trench. While the middle of his feet is over it and they are on it, any hiccup at all, his own, one that he lets go or one that slips, throws him off: that is the end of the walk ('out').
 * Whoever holds it in, or has none due, walks across; whoever flies over some of it, or comes down on it, has done nothing wrong. The way-finder has no hiccup leave the ground there, nor 0.05 s before and after. `wobbles`: seconds that it swings.
 */
export const PLANK = { wobbles: 1.2 };
/**
 * A soap bubble as big as he is, left over from the afternoon. Walking through it is nothing. A hiccup of any kind while the middle of his feet is in it does not throw him: it takes him up, `rises` metres a second,
 * on at his own pace, for `lasts` seconds or until a finger comes down: then it pops, and he falls from where he is. That touch loads nothing. What he floats into pops it, and has done no harm by it.
 * The way-finder has no hiccup in it. `under`: so far below his feet is the bottom of it. `pops`: seconds, for the eye.
 */
export const BUBBLE = { rises: 1.15, lasts: 2, under: 0.22, pops: 0.35 };
/**
 * A bouncy castle that fills the pavement. Nobody walks into it: whoever gets there is on it, and it throws him from one of its `spots` to the next (metres along it), always at `speed` metres a second, however high; and from the last one out over its edge, with the pavement's own gravity.
 * A finger that comes down in the last `tap` seconds before he lands on it, or in the first `late` after, is a tap: every tap makes this and all the bounces after it `more` metres higher, the way out too. `floor`: how high it is. `low`, `out`: a bounce, and the way out, without a tap.
 * On it no hiccup comes out of him, and a finger loads nothing. It never ends a walk. The way-finder counts on nobody's taps: out at `out`.
 */
export const CASTLE = { spots: [0.9, 1.8, 2.7] as const, speed: 1.6, floor: 0.5, low: 0.6, out: 0.8, more: 0.5, tap: 0.25, late: 0.1 };
/**
 * A pillow fight in an upstairs window. When the middle of his feet is `at` metres along it a feather is at his nose, and he hiccups three times running, small ones of `high` metres, each as soon as he is on his feet again. If he is in the air they begin when he is down.
 * Whoever has a finger down at that moment holds it in, and a finger that comes down in between swallows the rest. `falls`: metres before that place from which the feather can be seen coming down.
 */
export const FEATHER = { at: 0.45, times: 3, high: 0.5, falls: 5 };
/**
 * A revolving door that was delivered to the wrong address. He goes in, and it takes `turns` seconds to take him through; no hiccup comes out of him in there. From `lit[0]` to `lit[1]` metres along it the arrow is lit: the far side is open.
 * One tap then, and he comes out there. A tap at any other time puts him out at once, on the wrong side: `back` metres back, in `spins` seconds; so does no tap at all, at the end. After `tries` of those it lets him through by itself. It never ends a walk, and nothing stands in the metres that he is put back.
 */
export const REVOLVE = { turns: 1.6, lit: [0.55, 1.5] as const, back: 5, spins: 0.7, tries: 2 };
/**
 * A pair of shoes with springs under them, bouncing on the spot. When his toes are there they are on his feet, also when he is in the air just then: nobody gets past them without. For `lasts` seconds every landing bounces once more by itself, `high` metres, so every hiccup is two hops.
 * A bounce is no hiccup: nobody hears it, a finger can come down in it, and what was let go in the air comes out before it. The way-finder counts both hops, and there are only things of the first evenings (`with`) in the street for as long as he has them on; none of them where the world is drunk, or before a door.
 */
export const SPRINGS = { lasts: 5, high: 0.45, with: ['kerb', 'bin', 'lamp', 'washing', 'undrawn', 'cone', 'barrier', 'crossout', 'ducks'] as ObstacleId[] };
/**
 * A marching band that comes towards him in a row, at the jogger's pace: three, or two where there is less room once he knows them, far enough apart that each is a hop of its own. The flute is small (`flute`), the drum is as high as a bin, the tuba is as high as SIZE.band and wants a full hiccup.
 * `before`: seconds of street in front of each, for its hold, and `after` a tuba so much more, because he comes down later. `rows`: the orders in which they come. The first time it is always the first of them: low, higher, high.
 */
export const BAND = { flute: { w: 0.45, hi: 0.8 }, drum: { w: 0.7, hi: 1.1 }, tuba: { w: 0.8, hi: 1.5 }, before: { flute: 1.2, drum: 1.25, tuba: 1.55 }, after: 0.2, rows: [['flute', 'drum', 'tuba'], ['tuba', 'flute', 'drum'], ['flute', 'tuba', 'flute']] as BandPlayer[][] };
export type BandPlayer = 'flute' | 'drum' | 'tuba';
/**
 * A fountain let into the pavement: three stone frogs, `at` so many metres along it, each spitting a jet straight up for `on` seconds, one after another, `every` so many seconds. Its round begins when his toes are `wakes` metres from it, at one of `beats` moments.
 * A jet is `half` metres to either side and `high` metres high, and he is stopped by it only while it is there: between two of them, or over one, nothing happens. A frog fills its cheeks for `tells` seconds before it lets go.
 */
export const FOUNTAIN = { at: [0.6, 1.6, 2.6] as const, half: 0.15, high: 1, every: 0.9, on: 0.55, tells: 0.75, wakes: 7, beats: 6 };
/** Things with a rule of their own where others have a release window: no single hop over them is asked for. Their tests are in tests/further-b.test.ts and tests/further-c.test.ts. */
export const OWN_RULE: ObstacleId[] = [/*F*/ 'plank', 'band', 'fountain', 'wedding', 'gate', 'pram', 'crossing', 'seesaw', 'flowers', 'sofa', 'lead', 'squeak', 'letterbox', 'mower', 'leaves', 'kite', 'cure', 'geese', 'bucket', 'scooters', 'garage', 'bus', 'otherhik', 'steam', 'gnomes', 'fog'];
export const CAT = { hears: 4, wakes: 0.15, speed: 9, runs: 12, falls: 0.25, seat: 0.34 }; // seat: it sits on the bin that it knocked over, so high. A cone rolls off, and it sits where that stood
/**
 * Band B, from 1310 m. A parcel on the pavement, and in it one new shoe. Nothing of it is solid: he walks into it (his feet on the pavement) and it opens in `opens` seconds, and for `lasts` seconds everything hears him coming.
 * `hears`: what takes each of his steps for a hiccup as loud as `loud` metres, as far away as it hears a hiccup: the cat is off and takes its bin with it, the pigeons are up before he is there (and his hat stays),
 * the bicycles go over by themselves. None of that can spoil a way that was proved without the shoe. The pram is not in here: a baby that is woken ends the walk, and with the shoe on nobody could walk past one quietly. Nor is the watchman: his pole in the air is another thing to get past than the one that was proved. Whoever hops the parcel has no shoe.
 * `every`: it is one shoe, so every second step squeaks.
 */
export const SQUEAK = { lasts: 20, opens: 0.35, loud: 1.7, hears: ['cat', 'pigeons', 'bikes'] as ObstacleId[], every: 2, entry: 0.3, exit: 0.1 };
/**
 * Band B, from 1460 m. The neighbour with a cure stands at the far end of his garden fence, in nobody's way, and says what to do: hold your breath. The fence is the thing (2.4 m, as long as Preben's hammock):
 * whoever has a finger down from its first picket to its last has done it, and gets a nod. Whoever has not at any moment there has not: nothing stops him, but it comes double, which is one more
 * small hiccup a second later (at once after his next landing if he is in the air), as after a kerb; a touch swallows it. `tells`: he clears his throat when his fence is so many metres ahead, and the bubble is
 * up `talks` metres later, 0.9 s before the fence. `blames`: for so many seconds after not doing it, the cure is his excuse.
 */
export const CURE = { tells: 5.2, talks: 1.4, blames: 3 };
/**
 * Band B, from 1430 m. A kite string that slants along the pavement: `lo` metres up at the peg, `hi` metres up `w` metres on, where the kite is. There are two ways past it, and they are at two different moments.
 * Early: over its low end. If his feet are above the string all the way from the peg to `over` metres on (0.3 m rising to 0.46 m: the smallest hiccup does it), he has stepped over it, and the rest of it is behind him.
 * Late: under it. From `duck[0]` to `duck[1]` metres on, the string is at the height of his head (0.66 m to 0.87 m: `SIZE.kite`): there he bends his knees, as under a lamp post, and lets go when he is out.
 * Further on it is over his hat. Whoever does neither walks into it at head height. `clear`: so many metres of street behind that stay empty, where the string is still low enough to jump into.
 */
export const KITE = { w: 4, lo: 0.3, hi: 1.6, over: 0.5, duck: [1.1, 1.75] as const, clear: 1.2, spare: 0.03 };
/** How high the string is, so many metres from the peg. */
export const stringAt = (d: number): number => KITE.lo + (KITE.hi - KITE.lo) * d / KITE.w;
/**
 * Band B, from 1400 m. A wheelbarrow heaped with leaves, 1.2 m long and 0.8 m high. It never ends a walk: whoever touches it, on his feet or coming down in it, has the leaves over the whole picture for `blind` seconds
 * (they slide off one after another, so the street comes back bit by bit), and the barrow is empty after `settles` seconds. Whoever jumps it clean sees everything. `exit`: so long after its back edge
 * the street stays empty, so that what comes next is read 0.45 s after the last leaf has gone, and before anything has to be done about it.
 */
export const LEAVES = { blind: 1, settles: 0.8, exit: 1.1 };
/**
 * Band B, from 1370 m. A letterbox at the wall, in nobody's way. It eats his hat as he goes by (in `eats` seconds; only a hat of his own that is on his head) and posts it to the next one, which gives it back in `gives` seconds.
 * They always stand in twos, `BLOCK_GAPS` apart. Without the hat the cones do not know him: a cone between the two catches no hiccup, and stands where it stands (`Thing.posted`). `sees`: so far away it has seen the hat.
 * `lost`: if he never gets to the second one, the post brings the hat back after so many seconds. From then on they also come with one cone or two between them, where the street is made of cones.
 */
export const LETTERBOX = { eats: 0.35, gives: 0.45, sees: 3, lost: 9, entry: 0.3, exit: 0.1 };
/**
 * Band B, from 1340 m. A robot lawn-mower. Its round begins when his front is `wakes` metres away, so that it is the same for whoever walks at his pace: `in` seconds on the grass, where nothing of it is in the way,
 * then `out` seconds on the pavement, where it is as solid as a bin (0.6 m wide, 0.5 m to the lamp on its aerial). `tell`: its lamp flashes so long before it sets off, and it takes `drives` seconds to drive out,
 * so it is seen coming 0.75 s before it is in the way. `beats`: at how many moments of the round it can begin.
 */
export const MOWER = { wakes: 7, in: 1.5, out: 0.9, tell: 0.45, drives: 0.3, beats: 8 };
/**
 * Band C, from 1760 m. A lost duckling. Whoever comes to it, on his feet or down on it, has it on his hat; whoever hops over it leaves it where it is. `metres` further on its mother stands beside the way,
 * `ahead` metres in front of him when she is put there and never within `clear` metres of anything else; when his toes are `runs` metres from her it is off his hat and under her wing in `home` seconds.
 * While he has it the ducks step aside, lamp posts bend `sooner` metres earlier for the taller hat, after `says` seconds the pavement says where its mother is, and pigeons and letterboxes leave that hat alone. Nothing gets harder by it.
 */
export const DUCKLING = { metres: 80, ahead: 9, clear: 1.8, runs: 1.6, home: 0.38, sooner: 1.2, says: 1.4 };
/**
 * Band C, from 1880 m. A street photographer beside the way. When his toes are `from` metres from the camera the fingers go up, three, two, one, `count` seconds each, and then the flash (`flash` seconds) takes his picture
 * in whatever pose he is in; `shows` seconds later the photographer holds it up. Twelve poses (PHOTOS), kept in the save as an optional field (Progress.photos), and they hang on the fridge. `low`, `high`: metres up; `still`: slower than that he is at the top.
 */
export const PHOTO = { from: 5.9, count: 0.27, flash: 0.12, shows: 0.08, rises: 0.18, low: 1.2, high: 2, still: 2.5, landed: 0.2 };
export const PHOTOS: readonly PhotoId[] = ['walk', 'feels', 'knees', 'shaking', 'up', 'high', 'top', 'down', 'landed', 'slipped', 'cones', 'bare'];
/**
 * Band C, from 1910 m. A goose and her three children walk his way, slower (`speed`, metres a second towards him: less than none), from when he is `startsAt` metres behind them. One long hiccup past the whole family: she is `long` metres of it, the children the rest, `child` high.
 * Any hic less than `honks` metres behind them, and she turns on him in `turns` seconds: her neck goes flat and long, from `neck` metres up down to SIZE.geese, and the children run on. That only makes it easier: the way-finder reckons with her neck up. Nobody is ever touched: whoever does not get over them is told off, and sits down.
 */
export const GEESE = { speed: -0.6, startsAt: 9, honks: 5, turns: 0.15, lasts: 1.6, long: 0.8, neck: 0.8, child: 0.35 };
/**
 * Band C, from 1950 m. Three children on scooters, one after another from the front (BLOCK_GAPS), each `speed` metres a second from `startsAt` metres on. Low and fast: three quick hops, a small one each, in the same beat.
 * They have one bell between them: the first rings it `rings` metres before he is there, out of the picture. Whoever goes over one is looked up after (`glad` seconds). Nobody is ever touched: whoever does not get over one has them go round him, and sits down.
 */
export const SCOOTERS = { speed: 2, startsAt: 11, rings: 10, bell: 1.1, glad: 0.7 };
/**
 * Band C, from 1820 m. A man with a leaf blower stands at the far end of his wind and blows it at him: `reach` metres of street, from its front edge on. The machine shakes when his toes are `revs` metres from that, and it blows when he is there, until he is out of it.
 * A hiccup that comes out while the middle of his feet is in the wind throws him only `part` as high, and so not as far: hold longer, or jump before it. It is still as loud. Nothing of it ends a walk by itself; once he knows it, there is a piece of missing pavement in the wind (`blower+undrawn`: about 1.4 m into it).
 */
export const BLOWER = { reach: 4, revs: 2.4, part: 0.7, starts: 0.15, stops: 0.4 };
/**
 * Band C, from 1850 m. Stairs in the middle of the pavement, `steps` up and as many down, painted like the bars of a glockenspiel; `tread` metres each, `riser` metres higher than the last. He climbs at `pace` of his own and takes them two at a time, which makes six beats of 0.4 s.
 * On the stairs there is no real hiccup, his own neither: a tap (let go) is a small one that carries him up the next two steps, `skips` seconds of it and `up` metres high, and plays a note. A beat without one, and he stubs his toe. Nothing of that ends a walk.
 * All six played, and his next own hiccup is skipped. Whoever taps nothing walks out of them with a whole wait before his next one: that is what the way-finder reckons with. A finger that is down when they end begins to load there.
 */
export const STAIRS = { steps: 6, tread: 0.3, riser: 0.18, pace: 0.32, skips: 0.24, up: 0.16, beats: 6, lit: 0.45 };
Object.assign(RUNS, { geese: GEESE, scooters: SCOOTERS } satisfies typeof RUNS); // the geese: less than none
/**
 * Band C, from 1790 m. The window cleaner is somewhere up there, and his bucket swings on its rope across the pavement: `hook` metres up, its middle `rope` metres down from there, `swing` radians each way, there and back in `every` seconds.
 * Its round begins when his toes are `wakes` metres from it, at one of `beats` moments, so that it is the same for whoever walks at his pace. `half`, `tall`: half its width and half its height. At the ends of its swing it is over his hat:
 * whoever gets there while it is away walks on; otherwise bent knees are always low enough, wherever it is.
 */
export const BUCKET = { wakes: 9, hook: 3.2, rope: 2.355, swing: 0.6, every: 2.6, half: 0.17, tall: 0.155, beats: 8 };
/**
 * Band D, from 2200 m. A roller door that has come loose from its garage and rolls up and down across the pavement: from `least` (as good as shut) to `top` metres and back in `every` seconds.
 * Its round begins when his front is `wakes` metres away, at one of `beats` moments, so that it is the same for whoever walks at his pace. Nobody can wait for it, so the street only puts one down where it is high enough
 * when he gets there: over `duck` metres for bent knees, over `walk` metres for whoever stands up. Nobody gets under it in the air. The way-finder knows its round (doorAt in far-e.ts).
 */
export const GARAGE = { wakes: 8, every: 4.4, least: 0.05, top: 1.35, duck: 0.68, walk: 0.97, beats: 8 };
/**
 * Band D, from 2450 m. A drone with a parcel finds him and goes with him for SIZE.drone.w metres, 4.3 s at his pace, its parcel 2 m over the pavement: a ceiling. A small hiccup, his own among them, fits under it;
 * anything over 1.15 m bonks it. The first time there is nothing under it. After that two kerbs are, so many parts of the way along: two small taps. `away`: seconds in which it leaves. `finds`: metres before he is there that it is heard.
 */
export const DRONE = { kerbs: [0.3, 0.68] as const, away: 0.8, finds: 1.5, bonk: 1 };
/**
 * Band D, from 2400 m. A night bus at its stop, right across the pavement, with both doors open: in at the back and out at the front. The driver shuts them at any hiccup, his own too, from `hears` metres in front of the bus until he is out:
 * `warn` seconds of bell and lamps, then they are shut for `shut` seconds and open again by themselves. What he hiccups while that goes on makes no difference. `doors`: the middle of each, metres from the back of the bus, and `half` a door:
 * whoever is there while it is shut walks into it. Under the roof (SIZE.bus) his own small one fits, and nothing bigger. `folds`: seconds that a door takes, for the eye. `inside`: from where to where he is drawn in it. The way-finder counts every hiccup as one that shuts them.
 */
export const BUS = { hears: 6, spare: 0.3, warn: 0.45, shut: 0.7, doors: [0.9, 4.3] as const, half: 0.4, folds: 0.12, inside: [0.6, 4.6] as const, head: 1.02 };
/**
 * Band D, from 2300 m. Another Hik comes the other way, at the jogger's pace. When they are `apart` metres from each other they hiccup together, whatever he is doing: on his feet a small one; holding, one as high as he has loaded, there and then.
 * Only whoever is in the air already has had his. They cross in the air (the other one goes `leaps` metres a second for as long as he `hops`), and nothing of the other one is in the way. Once he knows him, a bin may stand between the two,
 * and then the height counts: hold in good time. `sees`: metres apart at which the other one has seen him.
 */
export const OTHER = { apart: 2, sees: 4.5, leaps: 3.4, hops: 0.62, high: 0.95 };
/**
 * Band D, from 2050 m. A paper boy. When the first of his bundles is still `rings` seconds short of being thrown he rings behind him, overtakes beside the way, rides `ahead` metres in front of him and throws one bundle after another, in a beat of about 0.85 s (BLOCK_GAPS):
 * three the first time, then also four. Each is thrown when his toes are `throws` metres from where it will lie, flies for `flies` seconds, and lies there 0.8 s before he is at it: a small hop each, in his beat. Only the bundles are in the way.
 * `comes`: seconds that he takes to get there. `back`: where he comes from. `winds`: seconds that his arm goes back before a throw. `gone`: seconds after the last one until nobody sees him any more.
 */
export const PAPERS = { rings: 1.15, throws: 5.2, flies: 0.3, ahead: 3.3, back: 2.8, comes: 1.05, winds: 0.4, gone: 1.6 };
/**
 * Band D, from 2100 m. A manhole lid that lets off steam every `every` seconds, for `lasts` seconds, after rattling for `warns`. Its round begins when his front is `wakes` metres away, at a moment that has it puff just as he is over it (`on` of `of` times), or keep quiet.
 * Whoever hiccups over it while it puffs (any hiccup, his own too; any part of him over the lid) goes up `high` metres: the highest jump in the game. Whoever walks over it then with nothing held is lifted `lifts` metres by the time the middle of his feet is `at` metres along it, and that is not a hiccup;
 * with a finger down it only warms his knees. Nothing of it ends a walk, and the street behind it stays empty for as long as the highest jump takes. The way-finder steps over it while it puffs, and never lets go on it.
 */
export const STEAM = { wakes: 8, every: 1.5, lasts: 0.36, warns: 0.45, rises: 0.6, high: 4.4, lifts: 0.9, at: 0.45, on: 2, of: 3 };
/**
 * Band D, from 2150 m. A garden swing on the pavement. Walked into it is a low thing like any other, and a hop goes over it. But whoever comes down on its seat (a whole foot on the edge counts) is thrown far and flat: `up` metres higher, at `gravity` instead of his own,
 * so that he is in the air for 1.6 s and comes down 7 m further on. What he had let go in the air is swallowed. Once he knows it a hole may lie behind it, `swing+undrawn`: under him if he swings, a second hop if he does not.
 * `pulls`: from so many metres on it swings back towards him. `at`: the front of its frame, metres in front of the seat. `rings`: seconds that it swings afterwards. `lands`: seconds more behind the hole, where he comes down.
 */
export const SWING = { up: 0.85, gravity: 3.6, pulls: 4, at: 0.65, rings: 1.6, lands: 0.5 };
/**
 * Band D, from 2250 m. Six garden gnomes in a row, `apart` metres from each other, each taller than the one before: from `low` to SIZE.gnomes metres. Too long to hop. Any hiccup with his front less than `hears` metres from the first (and `spare` inside that for the way-finder) tips it,
 * and they fall one on the next, `each` seconds apiece, which is as fast as he walks. Lying down they are a ramp: he runs up it, and its end, `ramp` metres up, throws him on like a lid. Whoever comes to one that still stands falls over it.
 */
export const GNOMES = { n: 6, apart: 0.5, low: 0.4, hears: 5, spare: 0.3, each: 0.1, ramp: 0.7, sways: 4.5 };
/**
 * Band D, from 2350 m. Fog, SIZE.fog.w metres of it (4.5 s). He sees `sees` metres, so nothing in it can be seen in time; each thing gives itself away when his toes are `pings` metres from it (1.2 s): a sound, low for what stands and high for what hangs, and a ring where it came from, `shows` seconds of it.
 * What is in it are old acquaintances, a bin and a lamp post, far apart: `first` the first time, `then` once he knows it, metres from where it begins. It comes and goes over `fades` metres. The fog itself is in nobody's way, and it is his excuse for whatever he walks into in there.
 */
export const FOG = { sees: 3, pings: 5.6, shows: 1.1, fades: 2.5, first: [['bin', 8], ['lamp', 15.5]] as [ObstacleId, number][], then: [['lamp', 6], ['bin', 11.5], ['bin', 17.5]] as [ObstacleId, number][] };
/** Band D: what is so long that the street has to look whether there is room for it at all, and how many seconds of street in front of it and behind it are reckoned with then. */
export const LONG: ObstacleId[] = ['drone', 'fog', 'marathon'];
export const LONG_ROOM = 1.7;
export const GAP = {
  notice: 0.05, spread: 0.15, slack: 0.38, slackOver: 220, early: 0.75, earlyOver: 30, // the first 60 m are kind
  rising: [[0.25, 1.05], [0.6, 0.85], [1, 0.7]] as const, // and so is the first part after a door: how far, and times the slack
  floor: 0.7, // the tightest there is, just before a door. What stands there has been proved like everything else
  tighter: { part: 0.2, from: 500, over: 900, floor: 0.6 }, // and from `from` metres on it all gets tighter, by up to this part, and `floor` is the tightest far out. Majid at 1229 m, 29 December: "not hard, can be a little harder"
  window: 0.16, spare: 0.1, coneSpare: 0.2, coneAgain: 0.15, // a cone after a cone: he is thinking of cones already
 
  hangExit: 0.1, hangSpare: 0.25, hangEntry: 0.3,
  bikesExit: 0.1, bikesEntry: 0.45, washingExit: 0.35, washingEntry: 0.35,
  gift: 0.1, giftRoom: 0.6, stumble: 0.3, stumbled: 1.5, beforeDoor: 10, last: 0.4, // seconds: the last thing stands as near to that as this, if there is a way past it
 
  room: 6, // metres left free in front of a been-here, so that it can begin on time; and how early a pick-up may come
};
if ((globalThis as { OLD_PLACES?: boolean }).OLD_PLACES) { Object.assign(GAP.tighter, { part: 0, floor: GAP.floor }); Object.assign(PHRASE.harder, { most: 0 }); }
/** The generator tests itself: a way through with every release this far from failing, else a longer gap. */
export const PROOF = { margin: 0.05, wider: 0.3, tries: 12, settle: 0.1 };

/** Section 7. */
export const WATER = { from: 40, y: 2.1, lasts: 8, entry: 0.75, exit: 0.45, after: 2, between: [0.15, 0.75] as const, early: 0.4, first: [18, 30] as const }; // early: where a been-here needs the rest of the place
export const BOO = { from: 230, first: 120, every: [440, 600] as const, y: 0.9, lasts: 4, safe: 1.0, clear: 1.1, blink: 0.12, entry: 0.4, exit: 0.3 };
export const SANDWICH = { pop: 1.0, safe: 1.0 };

export const SNACK_TIME = 0.4;

/** Section 8. */
export const FALL = { lock: 0.5, again: 1.2, freeze: 0.12, sit: 0.9, sleep: 4, houseIn: 2.6, houseStands: 2.2, excuseAgain: 1 / 3, nearly: 0.8, deep: 4, wakes: 0.5 };
export const DROP = { high: 3, time: 0.5 };
/**
 * Section 8, the excuse rides along. A person needs `finds` seconds to find a sentence and reads `letters` letters a second, never under `least` and never over `most` seconds,
 * counted from the moment the pencil begins it. A walk that begins sooner than that takes the excuse with it on a slip of paper: for as long as reading takes, between the two of `stays`,
 * and then it blows away in `goes` seconds. `plain`: letters to reckon with where nobody has said how long the sentence is.
 */
export const SLIP = { finds: 0.5, letters: 18, least: 1.2, most: 2.8, plain: 30, stays: [1.8, 2.4] as const, goes: 0.45 };
/** Section 7, chalk from his own earlier walks: the outline where the last one ended, the line of this sitting. `from`: none in the first metres of a walk, where the evening is still being written on the pavement; `opening`: the same when the game has just been opened, and the measurement at his own door is written first. `apart`: none is drawn within so many metres of one that counts for more. `stride`: he walked over it if he is no further past it than this; otherwise he was carried, and nothing is said. */
export const CHALK = { from: 16, opening: 25, apart: 5, stride: 1 };
/** One more go: his own hic is already on its way and the first gap is short, so that something happens soon. The gap after that is kind. */
export const AGAIN = { head: 1.3, slack: 1.5, then: 1.4 };

/** Two goes running that were over at once: in the next, the first thing he walks into says sorry instead. Only before the first door, and nobody mentions it. */
export const KIND = { goes: 2, within: 10 };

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

/**
 * Section 9, the thumb comes back. The same kind of thing has ended `KINDER.twice` walks running, each within `short` metres: in the next walk the pencil thumb is at the first one of that kind.
 * `ahead`: seconds before he would be at the thing from which the pencil thinks about it. `notice`: seconds before the touch from which the thumb is drawn even where something is still being read on the pavement.
 * `margins`: how early or late a release may be and still do, the kindest first. `same`: a new reckoning this close to the old one, in metres, changes nothing on the pavement. `near`: letting go this many seconds before the arrow is letting go at the arrow.
 */
export const HELP = { short: 100, ahead: 3, notice: 1, margins: [0.2, 0.15, 0.1, 0.05, 0.02] as const, same: 0.3, near: 0.25 };

/** Announced at the right edge so many seconds before they are seen, so that there is time to decide: what needs a long hold, and whoever comes running. `sooner`: added for one that is kinder. */
export const COMING = { notice: { crossout: 0.5, barrier: 0.5, jogger: 0.55, ducks: 0.4, sprinkler: 0.5, dog: 0.5, parrot: 0.55, band: 0.5, fountain: 0.4, gate: 0.6, pram: 0.5, crossing: 0.5, sofa: 0.5, lead: 0.7, geese: 0.5, scooters: 0.7, ...COMING_FAR, bus: 0.9 /* the last moment for an early one is 1.2 s before its door */, otherhik: 0.7, gnomes: 0.5 } as Partial<Record<ObstacleId, number>>, sooner: 0.3, least: 0.45 };

/** Section 18. A near mistake is a gag, and he walks on. Metres, seconds. */
export const NEARLY = {
  patience: [[0, 1.4], [140, 1.2], [280, 0.9], [550, 0.3]] as const,          // metres from home, and how much of the help is left there. In his own street they know him
  belly: { help: { barrier: 0.6, crossout: 0.6, bin: 0.45 } as Partial<Record<ObstacleId, number>>, time: 1.3, on: 0.52, high: 0.33, head: 0.16, beyond: 0.6 }, // help: his feet so far below the top. on: the part of the time that he lies there. high: his feet, if he stood, so far under the top. head: and so far up when he stands on it
  waltz: { least: 0.45, time: 1.35, beyond: 0.5 }, // least: his feet so far up. Lower than that he has simply walked into her
  look: { grace: 0.4, slow: 0.45, seen: 0.1 },            // seconds until he looks down, how much of his speed there is over nothing, and how short it may be to be worth a word
  duckling: { last: 1.1, time: 0.85, up: 0.42, beyond: 0.35, stays: 0.4 }, // last: metres of the row that duck. stays: he runs on the spot so far before the end of it
  shows: 1.4, lines: 3, again: 1 / 3,                     // seconds that he goes on as if nothing had happened; lines to write about each, and how often, once he has had the first
  preben: 0.35,                                           // seconds until he has sat up to watch the waltz
  looks: 0.8,                                             // seconds before he goes: down, and then at us
};
/** Kinder: it stands alone, with so many seconds of street before and after, and is announced sooner. The first of each that a save ever meets, and the next one of what has stopped him so many times running. */
export const KINDER = { first: ['barrier', 'crossout', 'undrawn', 'ducks', 'jogger'] as ObstacleId[], room: 0.9, twice: 2 };

/** Section 10. */
export const CAMERA = {
  near: 5.8, far: 6.8, farAt: 500, hik: 0.14, sees: 1.2, // sees: so many seconds of street are always before him, however fast he goes
  // At a door: from the gate on the street widens, he gets ahead to just under the middle, and is back in his place 1.5 s after the landing
  wide: 8, atHouse: 0.48, home: 1.5, narrows: 2.5,
  // Section 18: when something funny is done to him the street waits a little, so that whoever did it stays in the picture. Part of the width, and seconds there and back
  waits: 0.17, there: 0.35, stays: 0.35, back: 0.7,
};

/** Text on the pavement: metres past the landing, or past Hik for `ahead`. `stay`: seconds that it stands still at the left edge. Places and evenings are written there, whole, in front of him. */
export const TEXT = {
  margin: 0.25, stay: { title: Infinity, measure: 1.6, place: 1.8, note: 1.4 } as Partial<Record<PavementText['style'], number>>, houseNote: 2.6,
  title: -1, tonight: 3.2, sandwich: 6, place: 9.5, seen: 12, ahead: 1.2, sorry: 2.6, stays: 14,
};

export const GAG_ORDER: GagId[] = ['overRoof', 'spoon', 'turnsRound', 'doormat', 'straightThrough', 'withThePost', 'houseHasIt', 'otherSide', 'birdBox', 'highDoor', 'goodEvening', 'lace'];

/** Section 15. Her list: so many at a time, so many goes with the same one before she lets it go, and so many that are enough. The numbers at which she has got something ready for him. */
export const WISH = {
  shown: 3, patience: 8, enough: 20,
  every: 7, eager: 6, // at once for the first few; then she thinks of a new one at most every seventh go. That is what makes the list last
  long: ['near', 'hats3', 'wave', 'far', 'five', 'quiet'] as Exclude<WishId, 'justYou'>[], atLeast: 3, // but her list is never empty: if nothing is left, one of those that take a while, at once; or, when they are used up, a few goes later
  silence: 6.3, // seconds of empty street behind a glass of water, once in a go, while she would like to hear nothing
  ready: [3, 6, 9, 12, 15, 18, 19, 20] as const, shows: 1.6, after: 1.7, // after: seconds behind a door, so that the measurement is read first
  closer: 60, sandwich: 30, eleven: 11, near: 10, three: 3, five: 5, hats: 3, sleeps: 2, wave: 4, quiet: 8, away: 4, alone: { metres: 20, things: 2 },
  handed: 0.6, // metres from the lock: she can reach what he brings
};
/** What she wants fetched. `low` hangs where water does; for `high` he needs a lid, or nearly all he has. */
export const FETCH = { low: { y: 2.1, entry: 0.95, exit: 0.5 }, high: { y: 3.3, entry: 1.4, exit: 0.55 }, between: [0.2, 0.6] as const, last: 5.2 };
/** Every door of a go asks more: the sandwich at so many centimetres. */
export const CLIMB = { sandwich: [30, 30, 25, 20, 15] as const };
/** Section 16. Home. Metres from the lock, metres a second, and seconds. */
export const HOME = {
  early: 0.75,                      // on the evening when she wants only him: touched at most so long before it is due
  within: 0.07,                     // after that: so close when it would slip
  slowFrom: 0.1, slowAt: 0.045, last: 0.12, // the last centimetres
  in: 4.4, dark: 17, touch: 10, out: 5.4, bag: 2.5,
  plain: ['overRoof', 'doormat', 'houseHasIt', 'goodEvening'] as GagId[], // ways to miss that begin like any other visit
};
/** What the street has noticed. */
export const NOTICED = { woken: 5, lids: 25, startled: 10, metres: 25000, falls: 3 };

/**
 * Band I, from 4850 m. A scarecrow in a front garden that looks exactly like him. When his toes are `sees` metres from it the neighbours greet it, not him, for `greets` seconds. Nothing to do, and nothing in the way.
 */
export const SCARECROW = { sees: 3.6, greets: 1.9 };
/**
 * Band I, from 4450 m. A street musician, a one-man band, on his case beside the way. When Hik's toes are `ready` metres from him he takes a breath; when Hik is past he is up in `up` seconds, falls in, his back edge `behind` metres behind him,
 * and plays along with whoever is playing (src/audio/world.ts: a little nearer, and a drum on every step) for as long as Hik does not fall. Then he stops, in `stops` seconds. Nothing of him is in the way. `glad`: seconds that he is glad of a hiccup. `blames`: for so long he is an excuse.
 */
export const MUSICIAN = { ready: 2.5, up: 0.2, behind: 1.18, stops: 0.8, glad: 0.5, blames: 8 };
/**
 * Band I, from 4650 m. An owl on a post beside the way. When his toes are `from` metres from it, it fills up for `fills` seconds, and hoots (`hoots` seconds of that): it scares the hiccups out of him. For `lasts` seconds none comes by itself, no aftershock either;
 * only the thumb makes him jump. Then he waits as long as after any landing. `made`: what the street puts up in that time, one thing at a time. `end`: metres that are left before a gate.
 */
export const OWL = { from: 2.9, fills: 0.45, hoots: 0.7, lasts: 5, end: 4, made: ['kerb', 'bin', 'lamp', 'cone'] as ObstacleId[] };
/**
 * Band I, from 4750 m. A cold corner. From when he is at it no hiccup comes by itself for `lasts` seconds: three breaths, one a second, which count for him, and then two at once: a small one, and as his feet touch another.
 * In the air by then: both come when his feet touch. With a finger down there are none, and a finger that comes down between the two swallows the second. From `free` to `after` seconds after that moment nothing stands: he is in the air twice, and has to see again. `end`: metres before a gate.
 */
export const COLD = { lasts: 3, breath: 1, free: 0.25, after: 1.85, end: 4, made: ['kerb', 'bin', 'lamp', 'cone'] as ObstacleId[] };
/**
 * Band I, from 4250 m. A zebra crossing with a zebra on it. It waits, beside his line, with its back to him: nothing of it is solid. But from `hears` metres behind its hind legs (`legs` metres along) until he is past them by `past`, any hiccup that comes out, his own too, and it kicks, in `kicks` seconds:
 * it kicks the air, and his hat, and he sits down. Whoever is in the air already has had his. Hiccup before it, or hold until its tail is behind him. Announced: the last moment to press is well before it. Nobody is hurt.
 */
export const ZEBRA = { hears: 2, legs: 0.6, past: 0.35, wary: 0.45, kicks: 0.45 };
/**
 * Band I, from 4550 m. Chewing gum. Whoever treads in it (the middle of his feet, on the pavement) has it under his shoe, and the next hiccup, whichever it is, starts `late` seconds late, on a string. Once: then it lets go, in `snaps` seconds.
 * The x and the o know. A hop over it is free of it. For `lasts` seconds behind it only what everybody knows stands there.
 */
export const GUM = { late: 0.2, snaps: 0.35, lasts: 2.4, end: 4, made: ['kerb', 'bin', 'cone', 'barrier'] as ObstacleId[] };
OWN_RULE.push('zebra'); BAND_B.push('zebra'); COMING.notice.zebra = 0.5;
/**
 * Band I, from 4950 m. The queue at the bakery: six people, SIZE.queue long. Nobody ends a walk there. Whoever comes to it on his feet joins it, and shuffles along at `slow` of his pace; a hiccup jumps the queue, at the pace he always has in the air, and they tut for `tuts` seconds.
 * The longest hiccup goes over all six from the pavement in front of them to the pavement behind: that is the way that is proved. Announced.
 */
export const QUEUE = { slow: 0.4, tuts: 1.1, apart: 0.6, steps: 3.2 };
/**
 * Band I, from 4350 m. A neon sign that spells his name, and lets go of its letters one after another, H, I, K, `every` seconds apart: each flickers for `flick` seconds, falls for `falls` seconds from `up` metres, and stays where it lands: `at` metres along the sign, `wide` metres wide, as high as SIZE.neon.
 * Its round begins when his toes are `wakes` metres away, at one of `lands` (seconds from when he would be at the H until it is down), so that it is the same for whoever walks at his pace: the H is down and the others come down behind him, a small hop; or H and I are down, a longer one; or all of them wait until he is by.
 * Whoever is under one that falls is bonked; one that is down is stumbled over. The way-finder knows where each letter is at any moment (lettersAt in far-i.ts). The first time it is the small hop.
 */
export const NEON = { wakes: 12, every: 1.3, flick: 0.45, falls: 0.3, up: 2.5, at: [0.7, 1.8, 2.9] as const, wide: [0.5, 0.2, 0.5] as const, lands: [-0.3, -1.55, 0.6] as const };
/**
 * Band I, from 4000 m. The marathon comes through from the front: thirty runners in six bunches of five (SIZE.marathon each, a runner every `apart` metres), at the jogger's pace, one bunch after another (BLOCK_GAPS). Hop a bunch, come down in the gap. Nobody is hurt: whoever meets a runner sits down, and the runner goes on.
 * `awe`: seconds that a bunch looks up after him.
 */
export const MARATHON = { bunch: 5, apart: 0.3, awe: 0.7 };
Object.assign(RUNS, { marathon: JOGGER } satisfies typeof RUNS);
BLOCK_GAPS['everything+everything+everything'] = [1.35, 1.35]; // band J
BLOCK_GAPS['marathon+marathon+marathon+marathon+marathon+marathon'] = [1.55, 1.75, 1.45, 1.75, 1.55];
OWN_RULE.push('neon', 'marathon'); BAND_B.push('neon', 'marathon'); COMING.notice.queue = 0.6; COMING.notice.marathon = 0.55;
/**
 * Band I, from 4150 m. An arcade, `long` metres of it, and he walks on its ceiling, `up` metres over the pavement: a strip of pavement lifts off, turns over once and takes him there (`ribbon` metres), and another brings him down. Nothing about the rules changes, and nothing in src/core/way.ts knows about it:
 * whatever stands in there stands on the ceiling, and his hiccups throw him downwards. It is a matter of drawing (src/art/index.ts, vaulted). On the two ribbons nothing stands. `made`: what the street puts up in there, one thing at a time. `eases`: from this high a hop is drawn lower than it is, so that he does not go through the pavement.
 */
export const ARCADE = { long: 18, up: 3, ribbon: 2.4, end: 4, eases: 1.7, part: 0.4, made: ['kerb', 'bin', 'cone'] as ObstacleId[] };

/** Band H, from 3570 m (far-h.ts). Each is added to the lists above here, so that the bands do not write in each other's lines. */
export const BAND_H_IDS = Object.keys(BAND_H) as ObstacleId[];
WORDED.push(...BAND_H_IDS);
HARMLESS.push('followers', 'icecream', 'wind', 'skates', 'roofs', 'film'); SOFT.push('followers', 'icecream', 'wind', 'skates', 'roofs', 'film'); NOBODYS.push('followers', 'icecream', 'wind', 'skates');
Object.assign(ROOM, {
  drum: { entry: 0.6, exit: 1.2 }, // behind it: the highest that it throws him
  wind: { entry: 0.5, exit: 0.3 },
  skates: { entry: 0.4, exit: 0.4 },
  roofs: { entry: 0.8, exit: 0.5 },
  film: { entry: 0.4, exit: 0.5 },
  followers: { entry: 0.3, exit: 0.3 },
  icecream: { entry: 0.3, exit: 0.2, lead: 3, trail: 10 }, // for as long as it plays
} satisfies typeof ROOM);
/**
 * 77, from 3780 m. A cat sits beside the way and watches him go by. From then on the street counts what he gets past: `quiet` things running without a hiccup as loud as startles a lamp post, and the cat walks behind him; as many again,
 * and it is a duckling, and then a snail. A loud one, and the count begins again; whoever is with him stays, until he falls. There is less than a metre of street behind him in the picture: so the duckling walks at his heels, the cat behind it, `behind` metres, and the snail rides on the cat, `up` metres.
 * They only ever help: the cat runs ahead and clears any pigeons less than `sees` metres in front of him, with his hat still on; the duckling peeps `warns` seconds before he is at a hole. `joins`, `helps`: seconds, for the eye.
 */
export const FOLLOWERS = { quiet: 3, sees: 6.5, warns: 1.1, joins: 0.5, helps: 0.9, behind: [0.92, 0.52, 0.96] as const, up: [0, 0, 0.33] as const };
/**
 * 78, from 3850 m. The ice-cream van. When his toes are `from` metres from it it begins to roll along beside the way, at `rolls` of his pace, and plays four notes: the first after `first` seconds, then one every `beat` seconds (a tap is 0.52 s in the air, so there is time to load the next).
 * Any hiccup of his that comes out less than `near` seconds from a note, his own too, puts sprinkles on his hat, and they stay there until he falls. All four, and there is a cherry on it, and his next own hiccup is skipped. The street is empty for as long as it plays, and doing nothing costs nothing.
 */
export const ICE = { from: 4.4, first: 1, beat: 0.82, notes: 4, near: 0.16, ends: 0.5, rolls: 0.68 };
/**
 * 75, from 3640 m. Wind in the street, and two poles with flags. From the first pole on it blows for `half` metres, then there is none for `dead` metres, and from the second pole on it blows the other way for as long.
 * Against him (`head`) a hiccup that comes out there is only so high, and so shorter; from behind (`tail`) it is higher and longer. It is as loud as ever. The first one that he ever meets begins against him; after that it may be either: read the flags.
 * What stands in it is only `made` of what everybody knows, one thing at a time, and it is all behind him `end` metres before a gate. The way-finder knows where it blows and how (gusts in band-h.ts).
 */
export const WIND = { half: 12, dead: 2, head: 0.7, tail: 1.3, end: 4, made: ['kerb', 'bin', 'lamp', 'cone', 'undrawn', 'barrier'] as ObstacleId[] };
/**
 * 79, from 3920 m. A pair of roller skates on the pavement. He has them on from there, on his feet or in the air (they come after him, and are under him when he lands), for `long` metres of street, 5.6 seconds: `fast` times as fast, and he cannot bend his knees.
 * A finger loads as ever; it only does not make him any smaller. So nothing that hangs stands in there, only `made`, one thing at a time, all of it behind him well before a gate. Then they roll off by themselves (`rolls` seconds of that).
 * How fast he is depends on where he is and on nothing else, so the way-finder knows it (slowsOf). `h`: how high he stands on them, for the eye.
 */
export const SKATES = { long: 32, fast: 1.22, h: 0.09, rolls: 0.7, made: ['kerb', 'bin', 'cone', 'undrawn', 'barrier', 'crossout'] as ObstacleId[] };
/**
 * 74, from 3570 m. A big drum, skin up. Its side is as solid as a kerbstone of 0.52 m; whoever comes down on it from above (a whole foot on the edge counts) is on it, and it carries him from star to star (`stars`, metres from its front edge) at `pace` of his own,
 * in the air over it too: half a second from each to the next. Each landing on a star is a beat. A finger that comes down at most `early` seconds before a beat, or `late` seconds after it, is on it, and every bounce after that is higher; one at any other moment spoils that beat, so hammering does not help.
 * From the last star it throws him on: `throws` metres over the skin, for none, one, two or three beats. His own hiccup rests until he is down again. The way-finder reckons with none; the street behind it is empty for as long as the highest takes. `low`, `more`: the bounces on it, for the eye.
 */
export const DRUM = { stars: [0.8, 1.6, 2.4] as const, pace: 0.34, early: 0.2, late: 0.08, throws: [0.8, 1.3, 1.9, 2.6] as const, low: 0.16, more: 0.17, hit: 0.35 };
OWN_RULE.push('drum'); THROWS.push('drum'); BAND_B.push('drum');
/**
 * 76, from 3710 m. Three parked cars, nose to tail: 12 m, and two roads. Which it is, is decided at one moment, when the middle of his feet is at the first bonnet: whoever is in the air there and will be over it (`bonnet` metres up; a foot that is `grace` lower on its way down still counts)
 * comes down on the cars and walks on over their roofs (`roof`); whoever is on his feet, or too low, walks past them on the pavement. Up there everything is as on the street, only higher, and the lamp posts are at the height of his head: `lamps`, metres along, so near each other that he keeps his knees bent from the first to the last.
 * Below there is a bin to hop and a kerb (`low`). What stands on the one road is in nobody's way on the other. The way-finder proves both, and wants `sure` metres of air over the bonnet. `press`: seconds that a car dips under him, for the eye.
 */
export const ROOFS = { long: 4, cars: 3, bonnet: 0.75, roof: 1.35, grace: 0.45, sure: 0.12, lamps: [5.3, 6.4] as const, low: [['bin', 4.6], ['kerb', 9]] as [ObstacleId, number][], press: 0.4 };
/**
 * 80, from 3990 m. A film is being shot in the street. The set is SIZE.film.w metres long: first the mark where a take begins, then a piece of ordinary street, and from `scene` metres on the scene, up to the end, with the crew at `crew`. The board shuts as he comes to it (`claps` metres), and then it is quiet on set.
 * A hiccup as loud as startles a lamp post anywhere in the scene spoils the take: nothing can stop him any more, and `cut` seconds later he is back on the mark, 9 to 20 m back, on his feet and with his hiccup before him, and the board says take 2 (and 3). His metres go back with him: what he has walked is where he is.
 * What stands on the set stands there again as it stood, and what is behind the mark is as he left it. In the scene there is a small hole in the pavement (1.2 m), that any hiccup is enough for: `first`; and `then`, once he knows it, a bin on the way there, before it is quiet. (A bin in the scene itself would want a hiccup that is loud when a thumb is 0.05 s late.) The way-finder proves both: the way there, and the same again from the mark. `wipes`: seconds of the cut, for the eye.
 */
export const FILM = { scene: 9, crew: 12.3, claps: 1.6, cut: 0.8, wipes: 0.16, keeps: 3, first: [['undrawn', 15]] as [ObstacleId, number][], then: [['bin', 4], ['undrawn', 15]] as [ObstacleId, number][] };
LONG.push('film');
