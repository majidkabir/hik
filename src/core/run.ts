// The state of one walk home. The other modules in this folder change it, view.ts turns it into a picture.
import type { FallKind, FetchId, GagId, NearlyId, GameEvent, GameView, LineEvent, ObstacleId, PavementText, PhotoId, PickupId, PlaceId, RareId, RareView, Remembered, SightId, Told, TonightId, TrickId, WishId } from '../contract';
import type { Body } from './body';
import type { Ride } from './skate';
import type { Flown } from './pigeons';
import type { Train } from './far-h';
import { createDeck, type Deck } from './evening';
import type { Live } from './live';
import type { Sight } from './sights';
import type { Random } from './random';
import type { Street } from './street';
import { FRESH_IDS, KINDER, TEXT } from './tuning';
import type { AtHome } from './home';
import { createMemory, type Memory } from './memory';
import { refill, type Errand, type List } from './wishes';

/** What is kept between walks. */
export interface Progress {
  best: number; closest?: number; missed: number; excuses: string[]; notes: GagId[]; firstDone: boolean;
  chain: number;          // most lids without the pavement
  lids: number;           // all lids so far
  walks: number;          // goes since he first knew how it goes
  seen: SightId[];        // the last ones behind the wall
  deck: Deck;             // which evenings are still to come
  wishes: WishId[]; list: List; thought: number; // what has come true for her, what she would like next, and how many goes ago she last thought of something
  home: number;           // times
  memory: Memory;         // what the street remembers
  nearly: NearlyId[];     // what he has nearly fallen over, in every way there is
  met: ObstacleId[];      // of the hard ones, and (version 1.4) of the ones from further out. The first of each stands alone; what is from further out may come sooner once it is in here
  photos?: PhotoId[];     // band C: the poses in which the street photographer has caught him. Not there in a save from before, or before the first
  last?: number;          // whole metres at which the walk before this one ended. Not there: nobody has sat down yet, or he went in at his own door
}
export const createProgress = (): Progress => { const p: Progress = { best: 0, missed: 0, excuses: [], notes: [], firstDone: false, chain: 0, lids: 0, walks: 0, deck: createDeck(), seen: [], wishes: [], list: [], thought: 0, home: 0, memory: createMemory(), nearly: [], met: [] }; refill(p, true); return p; };

export interface Visit {
  door: number; gag: GagId;
  from: number;           // where the gate is
  walk?: number;          // the first visit ever is on tiptoe
  since?: number;         // seconds since the hic that sent him over
  hicAt: number; landed?: boolean;
  wrong?: number;         // next door: seconds since the key went in
  cm?: number; before?: number; // the measurement, and the best one until then
  climb: number;          // which door of this go it is, 1 to 5
  touched?: number;       // for how long he had been holding when it was due
  homing?: boolean; spared?: boolean; // this hold cannot slip; and nobody needs to hold it, because the app was left
  home?: boolean;         // he has just come out of this one
}
export interface Snack { fetch?: FetchId; key: number; id: PickupId; x: number; y: number; wasX: number; wasY: number; t: number; taken: number }
/** `stay`: seconds that it waits at the left edge before it scrolls away, so that it is always read whole. */
/** `from`: not written yet. As soon as he is there, the pencil writes it at the left edge, whole, instead of letting it slide in cut in half. */
export interface Written extends PavementText { stay: number; from?: number }
/** id: the kind of thing. key: the one it is for, once it is there. plan: where to press and let go, as last reckoned. thumb: what the pencil has drawn of it. sig: what he was doing when it was reckoned. held: he was holding a moment ago. over: it has been said. */
export interface Help { id: ObstacleId; key?: number; plan?: { x: number; xEnd: number }; thumb?: { x: number; xEnd: number }; sig?: string; held?: boolean; over?: boolean }
export interface Fallen { kind: FallKind; by: ObstacleId; key?: number; t: number; vy: number }

export interface Run {
  t: number; seed: number;
  street: Street; body: Body;
  wasX: number; wasY: number; wasLeft: number; wasWidth: number; wasStride: number; // one step ago, for drawing in between
  live: Live[]; seen: Set<number>;  // keys of things and pick-ups that have already come to life
  snacks: Snack[]; texts: Written[];
  gag: GagId; lastGag: GagId;       // at the next door, and at the last one
  visit?: Visit; fallen?: Fallen;
  finger: boolean;                  // down, also when he cannot use it
  hicX?: number; hicY?: number;     // where the last hic came out; hicY: on a lid
  stride: number; full: boolean; still: boolean; // the hold has reached full power; and has gone on until he went completely still
  sandwich: boolean; safe: number; clear: number; // seconds that nothing can hit him, seconds that things step aside
  hatOff: number;
  first: boolean;                   // the first walk ever
  tonight?: TonightId; dealt?: Deck; // what kind of evening it is, and the deck without it, until somebody touches
  sights: Sight[]; sightAt: number; // behind the wall; when the next one may come
  fate?: RareId; rare?: RareView & { door?: number };   // what is still to happen in this go, and what is happening
  sat?: boolean; rubs?: boolean;    // he has been on a horse; the pencil has something to rub out
  woken: number;                    // windows, tonight
  touched: boolean; rounds: number; // has anybody touched since the game was opened; how often he has gone round without
  mercy: number; thumb?: { x: number; xEnd: number };
  help?: Help;                      // the thumb comes back in this go, once, for the first one of what he is stuck on (first.ts)
  stumble: number;                  // seconds since he tripped over a kerb, 0 = not
  tripped: number;                  // when he last tripped over one that was not a present
  chain: number; bestChain: number; // lids since his feet last touched the pavement; most in this go
  lids: { x: number; y: number; n: number; t: number }[];
  hats: number;                     // cones that came along
  nearly?: { id: NearlyId; way: number; t: number; after?: number; q: Live; says?: string }; // what is being done to him, or just was. after: seconds since
  waits: number;                    // 0..1: the street waits a moment, so that whoever did it stays in the picture
  gags: NearlyId[];                 // all of them, in this walk
  bed?: Live;                       // whose hammock he lies in
  ride?: Ride;                      // version 1.4: the skateboard he is on
  hat?: Flown;                      // and the hat that a pigeon has
  skated?: boolean;                 // and he has had his say about one in this walk
  lain?: Live;                      // version 1.5: the mattress he lies on
  yawning?: boolean;                // he has caught a yawn, and it is not over
  bunch?: { t: number; off?: number; x: number; y: number }; // band C: the balloons that he has, seconds; 0..1 through leaving him, and where that was
  rung?: { t: number; x: number };  // band C: a hic in an underpass, on its way back, and where it came out
  planks?: { t: number; x: number }; // band C: the planks of a scaffold give under him, or jump over his hat: seconds, and where
  alarmed?: boolean;                // band C: a car alarm is going, and doubles his own hiccups
  paper?: { t: number; off?: number }; // a newspaper is on his face: seconds, and 0..1 through going
  blame?: { id: ObstacleId; t: number }; // the last of the further things that did something to him, and when: if he falls soon after, it was that
  noted: ObstacleId[];              // those of which the note has been written in this walk
  barked?: boolean;                 // the same for a dog
  gum?: { x: number; key: number; tight?: number; snap?: number }; // band I: chewing gum: where the spot is; seconds since it held him up, and since it let go
  calmed?: 'owl' | 'cold'; thawed?: number; // band I: what keeps his own hiccups away now; seconds since the cold let go of the two
  busker?: { t: number; x: number; stop?: number }; // band I: the street musician walks behind him, for so long, and sat there. stop: seconds since Hik fell
  boy?: { t: number; xs: number[] }; // band D: the paper boy has rung, so many seconds ago, and his bundles will lie there
  posted?: { t: number; back?: number; swept?: boolean }; // band B: his hat is in the post, for so many seconds; back: seconds since a letterbox gave it back, on its way to his head
  stamped?: boolean;                // and the house has had its say about that in this walk
  leaves?: number;                  // band B: seconds left with leaves over the whole picture
  raked?: boolean;                  // and the house has had its say about them in this walk
  cure?: { t: number; did: boolean }; // band B: the neighbour has seen whether he held his breath, so many seconds ago
  advised?: boolean;                // and the house has had its say about him in this walk
  squeak?: number;                  // band B: seconds left of the squeaky shoe. Not there, or 0: he has none on
  shod?: boolean;                   // and the house has had its say about it in this walk
  stairs?: { q: Live; played: number[]; taps: number; beat: number; t: number }; // band C: the stairs he is on, the beats that he has played, and seconds since his last tap
  cut?: { t: number; q: Live; done?: boolean }; // band H: he has spoiled a take, so many seconds ago. done: and is back on the mark
  sprinkles?: number;               // band H: on his hat, of four
  train?: Train;                    // band H: who walks behind him
  duckling?: { from: number; t: number; mother?: Live }; // band C: a lost duckling is on his hat, since where and for how many seconds; and its mother, once she is there
  nears: { x: number; y: number; cm: number; t: number }[];
  after?: GameView['after'];        // where the next go will begin
  eager: boolean;                   // touched too soon after a fall: he starts again as soon as he may
  slip?: { key: string; vars?: PavementText['vars']; stays: number }; // the excuse of the fall before this walk, which nobody had the time to read: it comes along for so many seconds. When the game is opened: his record (game.ts, launch). Only the picture knows about it
  dropping: boolean;                // the finger that started this go is still down, or just was
  bestWas: number;                  // the record when this go began
  lastWas: number; sittingWas: number; // where the walk before this one ended, and the furthest of this sitting, when this go began. 0: there is none, or he is somebody new
  passedBest: boolean; place: PlaceId; night: number; tricks: TrickId[];
  from: number; doors: number; lastCm: number; // where this go began, doors so far, and how close he was at the last one
  errand: Errand; wished?: { id: WishId; t: number }; ready: number; // her list; what is being crossed out; what she has got ready
  carry?: FetchId; took?: { id: FetchId; door: number; at: number }; claps?: { door: number; at: number }; // what he brings, and when she got it
  justYou: boolean; home?: AtHome; shoes: boolean; bagAt?: number; // section 16
  remembers?: Remembered;
  told: Told;                       // what happened, for the poster
}
export interface Session {
  progress: Progress; random: Random; emit: (e: GameEvent | LineEvent) => void;
  gags: GagId[];                    // still to come, when all have been seen
  known: Set<ObstacleId>;           // what somebody new has got past, so that the thumb need not show it any more
  taught: boolean;                  // has once held it in long enough to see what that does
  began?: PlaceId[];                // the first two places of the last go, so that the next one begins somewhere else
  short: number;                    // goes running that were over at once
  ways: Partial<Record<NearlyId, number>>; lines: Partial<Record<NearlyId, number>>; // how it looked the last time, and what was written about it
  goes: number;                     // how often he has started again since the game was opened
  sitting: number;                  // the furthest that somebody has walked since the game was opened, in whole metres. 0: nothing yet
  letters?: (key: string) => number; // how long the sentence with this key is, in the language on the screen (GameOptions.letters)
}
/** What a save can have met: the hard ones of the first night, and what comes from further out. */
export const MEETS: readonly ObstacleId[] = [...KINDER.first, ...FRESH_IDS];
/** The first of the hard ones is behind him, or he is in it. The next need not stand alone. */
export function getToKnow({ progress: { met } }: Session, id: ObstacleId): void {
  if (MEETS.includes(id) && !met.includes(id)) met.push(id);
}
export function say(run: Run, style: PavementText['style'], key: string, x: number, vars?: PavementText['vars'], stay = TEXT.stay[style] ?? 0): void {
  run.texts.push({ key, vars, x, t: 0, style, stay });
}
/** Something to be read, written when he is at `from`. */
export function write(run: Run, style: PavementText['style'], key: string, from: number, vars?: PavementText['vars'], stay = TEXT.stay[style] ?? 0): void {
  run.texts.push({ key, vars, x: from, t: 0, style, stay, from });
}
