// The types between simulation, drawing, sound and app. Owned by the product owner.
// Units: metres and seconds, y up, y = 0 is the pavement. See docs/STORY.md for every rule.
// Need another field? Add it as OPTIONAL with a comment and say so in your report. Never rename or remove.

export type Lang = 'en' | 'da';
export type ObstacleId = 'kerb' | 'bin' | 'lamp' | 'washing' | 'bikes' | 'hammock' | 'undrawn' | 'cone' | 'barrier' | 'crossout' | 'ducks' | 'jogger';
export type TrickId = 'oneEye' | 'dejaVu' | 'catching' | 'words' | 'lean';
export type PlaceId = 1 | 2 | 3 | 4 | 5;
export type PickupId = 'water' | 'boo' | 'sandwich';
export type GagId = 'overRoof' | 'spoon' | 'turnsRound' | 'doormat' | 'straightThrough' | 'withThePost' | 'houseHasIt' | 'otherSide' | 'birdBox' | 'highDoor' | 'goodEvening' | 'lace';
export type FallKind = 'trip' | 'bonk' | 'woken' | 'out';

export type HikMode = 'walk' | 'air' | 'fall' | 'sit' | 'asleep' | 'cured' | 'visit';

export interface HikView {
  hats?: number;         // cones that came along, 0..3 (docs/FUN.md 1.4)
  big?: boolean;         // held 1.15 s or more: completely still, a big one is ready
  x: number; y: number; vy: number; speed: number; // x is the middle of his feet
  mode: HikMode;
  holding: boolean;
  hold: number;          // seconds held; 0 when not holding
  holdLimit: number;     // 1.35, or 2.0 with water
  strain: number;        // 0..1 from full power (0.90 s) to the slip
  hitH: number;          // 0.85 standing, 0.60 held
  stride: number;        // walk phase in radians; one full stride is 2π
  airT: number;          // 0..1 through the flight
  spin: number;          // radians; used when it slipped out
  sinceHic: number;      // seconds since the last hiccup came out
  sinceLand: number;     // seconds since the last landing
  slope: number;         // -1..1 street slope here (trick lean), 1 = steepest uphill; the beer stays level
  hatOff: number;        // 0 = on his head, else 0..1 through a hat-only near miss
  sandwich: boolean;
  safe: number;          // seconds of safety left after the sandwich
  fall?: { kind: FallKind; t: number; by: ObstacleId };
  stumble?: number;      // 0..1 through tripping over the gift kerb, which never ends a run; he keeps walking
}

export interface ObstacleView {
  squash?: number;       // 1..0 after he came down on its lid
  startled?: number;     // 1..0 lamp bolt upright, not solid
  gone?: boolean;        // cone went along as a hat: do not draw
  key: number; id: ObstacleId;
  x: number;             // front (left) edge
  w: number;
  lo: number; hi: number; // solid band; pits have lo = hi = 0
  t: number;             // seconds alive, for idle movement
  y?: number;            // cone in the air
  act: number;           // 0..1: lamp bend, cone puff, Preben waking, duck looking, bin nod; a bin that lies down: sitting up (hi grows with it)
  fallen?: number[];     // bikes: 0..1 for each of the six
  asleep?: boolean;      // night 2 bin lying down
  ghost?: number;        // oneEye false copy: opacity 1..0
  wet?: boolean;         // dejaVu swapped one
  word?: boolean;        // trick words: draw the stretched word in a dashed box
  aside?: number;        // 0..1 stepping out of the way while he is cured
  plank?: boolean;       // undrawn: the sandwich was used here, the artist has drawn a plank across
  shoved?: number;       // first run: 0..1 through shuffling 4 m back and saying sorry
}

export interface PickupView { key: number; id: PickupId; x: number; y: number; t: number; taken: number }

export interface HouseView {
  x: number;             // left wall; 3.2 wide, 3.6 tall
  gag: GagId;
  phase: 'behind' | 'waiting' | 'approach' | 'turn' | 'tag' | 'done'; // behind = hopping past behind the roofs
  p: number;             // 0..1 through this phase
  keyCm?: number;        // key to lock now
  resultCm?: number;     // the measurement, once there is one
}

export interface Mark { kind: 'x' | 'o' | 'coneX'; x: number; y?: number; big?: boolean; /* o on a lid; o with a second ring */ strength: number; sleepy?: boolean; edge?: boolean;
  bump?: boolean;        // o only: letting go now would hit something that hangs; draw it broken open at the top
} // edge: its place is beyond the right edge of the screen; it waits there, half size

export interface PavementText { key: string; vars?: Record<string, string | number>; x: number; t: number; style: 'title' | 'place' | 'note' | 'excuse' | 'score' | 'record' | 'measure'; still?: number } // still: hangs still on the screen, not on the street (the house's note, `miss.*`); 0..1 through its time

export interface GameView {
  lids?: { x: number; y: number; n: number; t: number }[]; // the number the red pencil writes on a lid as he leaves it
  doorAt?: number;       // where the next door is
  t: number; dist: number; night: number; place: PlaceId;
  placeBlend: number;    // 0..1 how far the next place has taken over at the right edge
  tricks: TrickId[];
  camX: number;          // world x at the left edge of the screen
  streetW: number;       // metres of street across the screen
  hik: HikView;
  obstacles: ObstacleView[]; pickups: PickupView[]; house?: HouseView;
  marks: Mark[]; texts: PavementText[];
  boo: number;           // 0..1 how "properly drawn" the world is
  hitStop: number;       // seconds since the fall; the red pencil circle draws from here
  nears?: { x: number; y: number; cm: number; t: number }[]; // near misses: the red pencil writes the distance beside the thing, about 1.2 s
  slopeAt(x: number): number;    // metres of ground height, 0 without lean
  seed: number; missed: number;
  coming?: { id: ObstacleId; in: number }[];          // still beyond the right edge, seen in so many seconds (0.25..0): a small sign at the edge
  nextPlace?: PlaceId;                                // what placeBlend is about
  paused?: number;                                    // seconds since the walk was stopped; the street stands still, only small things may move
  dejaVu?: { x: number; period: number };             // the background repeats three times from x, every `period` metres
  thumb?: { x: number; xEnd: number; down: boolean }; // pencil thumb on the pavement. Press at x, let go at xEnd. After a fall: tap anywhere, "again"
}

export type GameEvent =
  | { type: 'step'; pitch: number }                       // pitch 0..1 climbs over the last four
  | { type: 'holdStart' } | { type: 'full' }
  | { type: 'hic'; power: number; how: 'own' | 'let' | 'slip' | 'after' | 'house' | 'cone'; }
  | { type: 'land'; power: number }
  | { type: 'bounce'; id: ObstacleId; n: number; power: number } | { type: 'big' } | { type: 'startle' }
  | { type: 'hatOn'; n: number } | { type: 'hatLost'; left: number } | { type: 'pavement'; n: number }
  | { type: 'near'; cm?: number; x?: number } | { type: 'hat' } | { type: 'stumble' }
  | { type: 'bikeFall'; i: number } | { type: 'coneCaught' } | { type: 'lampBend' } | { type: 'joggerHi' } | { type: 'ducks' }
  | { type: 'pickup'; id: PickupId } | { type: 'cureEnd' } | { type: 'sandwichUsed' }
  | { type: 'gate' } | { type: 'gag'; id: GagId; phase: 'turn' | 'tag' } | { type: 'measure'; cm: number }
  | { type: 'fall'; kind: FallKind; by: ObstacleId } | { type: 'restart' }
  | { type: 'place'; place: PlaceId } | { type: 'trick'; id: TrickId; on: boolean } | { type: 'record' };

// src/art/index.ts exports createArt(): Art
export interface Art {
  // Sizes are CSS pixels; ctx is already scaled for the device pixel ratio. safe = notch and home bar insets.
  render(ctx: CanvasRenderingContext2D, view: GameView, o: { w: number; h: number; safeTop: number; safeBottom: number; calm: boolean; lang: Lang; tr: (key: string, vars?: Record<string, string | number>) => string }): void;
  resize(w: number, h: number, dpr: number): void;
  // Small standing pictures for the fridge, buttons and the store.
  sticker(ctx: CanvasRenderingContext2D, id: string, size: number): void;
}

// src/audio/index.ts exports createAudio(): Audio
export interface GameAudio {
  unlock(): void;                                   // first touch
  setOn(on: boolean): void;
  setMusic?(on: boolean): void;                     // music only; steps, hum and hiccups go on
  suspend(): void; resume(): void;
  events(list: GameEvent[]): void;
  frame(view: GameView): void;                       // hum follows hik.hold, music follows place, tricks, boo
}
