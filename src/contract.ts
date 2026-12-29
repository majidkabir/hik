// The types between simulation, drawing, sound and app. Owned by the product owner.
// Units: metres and seconds, y up, y = 0 is the pavement. See docs/STORY.md for every rule.
// Need another field? Add it as OPTIONAL with a comment and say so in your report. Never rename or remove.

export type Lang = 'en' | 'da' | 'fa'; // fa is Persian: right to left, joined letters, Persian digits
export type ObstacleId = 'kerb' | 'bin' | 'lamp' | 'washing' | 'bikes' | 'hammock' | 'undrawn' | 'cone' | 'barrier' | 'crossout' | 'ducks' | 'jogger'
  | 'cat' | 'sprinkler' | 'skateboard' | 'pigeons' | 'dog' // version 1.4, further out (docs/STORY.md section 6, "Further out")
  | 'mattress' | 'football' | 'puddle' | 'cyclist' | 'yawn' | 'hose' | 'parrot' | 'cement' | 'newspaper' // version 1.5, band A: 780 to 980 m
  | 'gate' | 'pram' | 'trolley' | 'crossing' | 'seesaw' | 'flowers' | 'watchman' | 'sofa' | 'lead' // band B, from 1050 m
  | 'squeak' | 'mower' | 'letterbox' | 'leaves' | 'kite' | 'cure' // band B, from 1310 m: the parcel with the squeaky shoe
  | 'alarm'
  | 'beachball'
  | 'boom'
  | 'trampoline'
  | 'balloons'
  | 'underpass'
  | 'bags'
  | 'scaffold' // band C: 1500 to 1730 m
  | 'duckling' | 'photo' | 'geese' | 'bucket' | 'scooters' | 'blower' | 'stairs' // band C, from 1760 m
  | 'garage' | 'drone' | 'bus' | 'otherhik' | 'paperboy' | 'steam' | 'swing' | 'gnomes' | 'fog' // band D, from 2050 m
  | 'scarecrow' | 'musician' | 'owl' | 'cold' | 'zebra' | 'gum' | 'queue' | 'neon' | 'marathon' | 'arcade' // band I, from 4000 m
  | 'statue' | 'lampsabed' | 'moon' | 'hand' | 'eraser' | 'desk' | 'everything' | 'preben' | 'joggerwalks' | 'house' // band J, from 5100 m
  | 'walkway' | 'carpet' | 'plank' | 'bubble' | 'band' | 'fountain' | 'castle' | 'feather' | 'revolving' | 'springs' // band F, from 2500 m (core/far-f.ts)
  | 'drum' | 'wind' | 'roofs' | 'followers' | 'icecream' | 'skates' | 'film' // band H, from 3570 m
  | BandG; // 3000 to 3500 m
/** Band G, 3000 to 3500 m (things-100.md, 66 to 73), a line each. */
export type BandG =
  | 'sweeper'
  | 'moles'
  | 'drawbridge'
  | 'crystal'
  | 'torch'
  | 'yesterday'
  | 'wedding'
  | 'snail'
  ;
export type Follower = 'cat' | 'duckling' | 'snail'; // band H
export type TrickId = 'oneEye' | 'dejaVu' | 'catching' | 'words' | 'lean';
export type PlaceId = 1 | 2 | 3 | 4 | 5;
/** Things she would like him to bring (docs/FUN.md 3.1). As a pick-up (PickupView.fetch): milk, postcard and bread hang low (y 2.1), pate, pencil and bulb high (y 3.3). */
export type FetchId = 'milk' | 'postcard' | 'bread' | 'pate' | 'pencil' | 'bulb';
export type PickupId = 'water' | 'boo' | 'sandwich';
export type GagId = 'overRoof' | 'spoon' | 'turnsRound' | 'doormat' | 'straightThrough' | 'withThePost' | 'houseHasIt' | 'otherSide' | 'birdBox' | 'highDoor' | 'goodEvening' | 'lace';
/** Band C: the poses in which the street photographer can catch him. They are kept in the save and hang on the fridge. */
export type PhotoId = 'walk' | 'feels' | 'knees' | 'shaking' | 'up' | 'high' | 'top' | 'down' | 'landed' | 'slipped' | 'cones' | 'bare';
export type FallKind = 'trip' | 'bonk' | 'woken' | 'out';

// Wave 2 (docs/FUN.md 2). What each field means to the drawing is said beside it.
export type TonightId = 'bins' | 'dark' | 'family' | 'ducks' | 'birthday' | 'hush' | 'bed' | 'glasses' | 'tidy' | 'hurry' | 'morning' | 'laundry' | 'glasswater' | 'digging' | 'other' | 'snow' | 'turned' | 'moon' | 'swapped' | 'none';
export type SightId = 'cat' | 'twins' | 'pianist' | 'photo' | 'bath' | 'aerial' | 'goldfish' | 'portrait' | 'chess' | 'balcony' | 'plant' | 'clock' | 'snail' | 'baby' | 'duck' | 'tuba' | 'ladder' | 'curtain' | 'lovers' | 'post' | 'moonlight' | 'knitting' | 'statue' | 'housePhoto';
export type RareId = 'late' | 'gust' | 'lampWalk' | 'horse' | 'friend' | 'hand';
/** Something that passes by behind the garden wall, at half his speed. x: the left edge of the screen (camX) at the moment it was born; it comes in from the right by itself. t: seconds since then. hic: seconds since it answered his hiccup, undefined until it has. In the picture while camX - x is between 1 and 15; let it answer the first hic between 3 and 11; drop it after 16. */
export interface SightView { id: SightId; x: number; t: number; hic?: number }
/** At most one. t: seconds since this phase began (or since it began at all, where there are no phases).
 *  late: t only, 4.6 s. gust: t only, until the next door has been missed; `landed` true from his landing there on (his hat is back). lampWalk: while the house is 'behind'.
 *  horse: x = its front; 'up' 1.2 s, 'ride' (he sits on it; keep hik.y 0, it is drawn), 'down' 1 s. friend: x = Preben, on the garden wall; at a door he goes in by himself after the hic.
 *  hand: x = the door it draws; 'draw' 1.8 s, 'wait', 'in' (Hik has gone through, do not move him for 0.6 s), 'out' (x = where he comes out again), 'rub' (the score is being rubbed out) */
export interface RareView { id: RareId; x: number; t: number; phase?: 'up' | 'ride' | 'down' | 'draw' | 'wait' | 'in' | 'out' | 'rub'; landed?: boolean }

// Wave 3 (docs/FUN.md 3).
export type WishId = 'lid' | 'closer' | 'milk' | 'hat' | 'loud' | 'preben' | 'three' | 'sandwich' | 'lamp' | 'pate' | 'near' | 'postcard' | 'wave' | 'two' | 'quiet' | 'pencil' | 'hats3' | 'hammock' | 'far' | 'bikes' | 'alone' | 'five' | 'eleven' | 'light' | 'dance' | 'nothing' | 'justYou';
/** 3.3, from the click on. The camera, every light and every word of it are in the drawing: while there is a `home`, give no texts, no marks, hold camX, streetW and hik still (x = house.x - 0.45, y 0, mode 'visit') and keep view.house on phase 'approach', keyCm 0.
 *  t: seconds since this phase began. held: how long he stood there with the key in the lock.
 *  lock: until the finger is lifted. in: 4.4 s. dark: 17 s (a touch counts from 10 s on). hic: until a touch. out: 5.4 s, then his own hic at the door, as an ordinary miss with hik.shoes and house.sock true for ever, and house.bag at this one door.
 *  Texts it asks for: sorry, thereYouAre, score {n: 0}, binOut. */
export interface HomeView { phase: 'lock' | 'in' | 'dark' | 'hic' | 'out'; t: number; held: number }
/** What the street remembers (3.4). Each true for ever, except cushion: the thing he fell over three times running, for the next go only. */
export interface Remembered { preben?: boolean; mats?: boolean; glasses?: boolean; gap?: boolean; photo?: boolean; cushion?: ObstacleId; sign?: boolean; wave?: boolean }

// Version 1.1: nearly is funny (docs/STORY.md 18).
/** belly: over the top on his stomach. waltz: the jogger catches him. look: he walks on nothing until he looks down. duckling: the last ones duck. ear: he hiccups right in the ear of a lamp post, and is nearly past it. */
export type NearlyId = 'belly' | 'waltz' | 'look' | 'duckling' | 'ear';
/** way: which drawing of it, from 0. p: 0..1 while it is done to him, then 1; `look` and `ear` begin at 1: he is on his way already. t: seconds since it began. after: seconds since it was over. x, w, top: the thing it happened with. */
export interface NearlyView { id: NearlyId; way: number; p: number; t: number; after?: number; x: number; w: number; top: number }

/** What happened on a walk, for whoever tells about it afterwards: the LOST poster. Counted in src/core/told.ts, one line for each kind of event. */
export type Deed = 'hic' | 'slip' | 'big' | 'lid' | 'bed' | 'startle' | 'hatLost' | 'stumble' | 'bikes' | 'cones' | 'ducks' | 'hello' | 'near' | 'saved' | NearlyId | PickupId | RareId
  | 'yawn' | 'wade' | 'face' // he caught a yawn; he walked through wet cement; a newspaper landed on his face
  | 'mattress' | 'header' | 'slide' // version 1.5: he lay down on a mattress; he headed a football back; he came down in a puddle and slid
  | 'cat' | 'skate' | 'strike' | 'pigeons' | 'hatBack' | 'bark' | 'squeak'; // and from 1310 m, he put on the squeaky shoe. Before that, version 1.4: he sent the cat off; he rode a skateboard; it bowled something over; pigeons took his hat; he jumped and got it back
export interface Told {
  seed: number; t: number; far: number; left: number; // seconds, metres, and metres that were left to the next door
  place: PlaceId; night: number; tonight?: TonightId;
  by: ObstacleId; kind: FallKind; word?: boolean; // what stopped him; it was only written there
  sent?: FetchId; has?: FetchId; gave?: FetchId;      // what she would like him to fetch, what he had in his hand when he fell, what she got
  doors: number; gags: GagId[]; cm?: number;          // times past his own door, in which ways, and the closest measurement
  hats: number; chain: number; woken: number; shoes: boolean; // most hats on top of his own, most lids in a row, windows on the evening `hush`, both shoes on
  record?: boolean;                                   // further than ever
  did: Partial<Record<Deed, number>>;                 // so many times
}

export type HikMode = 'walk' | 'air' | 'fall' | 'sit' | 'asleep' | 'cured' | 'visit';

export interface HikView {
  breath?: { n: 1 | 2 | 3; k: number; burst?: number }; // band I: his breath in the cold: the first, second or third, 0..1 through it; burst: 0..1, the third lets the two out
  homing?: boolean;      // this hold cannot slip any more (3.3): from now on he stops shaking, and no x is drawn
  shoes?: boolean;       // he has been home: both shoes
  carry?: FetchId;       // in his free hand until the next door
  inBed?: number;        // 0..1 through the 0.5 s he lies beside Preben in the hammock (docs/FUN.md 2.3). x and y: where he lies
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
  fall?: { kind: FallKind; t: number; by: ObstacleId; key?: number }; // key: which one of them, where several come running one after another
  nearly?: NearlyView;   // mode stays 'air' while p < 1. x and y are his feet, or where they would be
  over?: number;         // 0..1: he walks on nothing. At 1 he looks down, and fall.kind 'out' begins, which waits 0.8 s before he goes
  stumble?: number;      // 0..1 through tripping over the gift kerb, which never ends a run; he keeps walking
  paper?: { t: number; off?: number }; // version 1.5: a newspaper is on his face, for so many seconds. off 0..1: it has been blown off, or has let go
  yawn?: number;         // version 1.5: seconds for which he still yawns, and cannot hiccup at all
  bunch?: { t: number; off?: number; x: number; y: number; strain: number }; // band C: balloons in his left hand, for `t` seconds; strain 0..1 they carry him. off 0..1: they have let go of him at x, y, and are away
  laden?: number;        // band C: he has a shopping bag in each hand. 0..1: how much they pull at him
  washed?: number;       // band G: 0..1, he is in the belly of the street sweeper, which draws what can be seen of him
  floor?: number;        // band G: so many metres of y are what he walks on: a table, a deck, the half of a bridge
  road?: 'up' | 'low';  // band C: he is on a scaffold (y counts from the street, as always), or under it
  loud?: number;         // band C: seconds for which a car alarm still doubles his own hiccups
  slides?: number;       // version 1.5: metres that he still slides, out of a puddle. His feet are together and he leans back
  lies?: { p: number; soft: boolean }; // version 1.5: he lies on a mattress, 0..1 through it. soft: he came down on it; otherwise he walked into it and lies on his face. mode stays 'air'; y is how high he lies
  board?: { t: number; back: boolean; n: number }; // version 1.4: he is on a skateboard, for so many seconds. back: he walked into it, and rides it backwards. n: what he has bowled over. His y stays 0: draw him 0.12 m up, on it. The board is among the obstacles, under him
  cart?: { key: number; t: number }; // band B: he sits in a shopping trolley, the obstacle with this key, for so many seconds. His y stays 0: draw him in its basket, 0.5 m along and 0.4 m up, between its far side and its near side. Nothing that hangs can touch him there
  bus?: number;          // band D: the key of the bus that he is walking through. He is drawn in it
  sofa?: { key: number; t: number }; // band B: he sits on the removal men's sofa, the obstacle with this key, for so many seconds, and they carry him. His y stays 0: draw him on its seat, 1.3 m along and 0.95 m up, behind its arms
  springs?: { left: number; bounce?: number }; // band F: he has spring shoes on, for so many seconds yet; 0..1 through the bounce that they add to a landing
  due?: number;          // version 1.3: seconds until his own hiccup comes by itself, and only in the last 0.6 s of that. Not there while he holds, has drunk water, is cured, flies, is at a door, or wherever else none can come. He feels it: the drawing shows it on his body, not on the pavement
  bare?: boolean;        // band B: his hat is in the post (a letterbox ate it): draw him without it
  lift?: number;         // band C: metres that whatever he walks on is above the pavement here (the stairs). His y is counted from there. skip: 0..1 through the small hiccup that a tap is on them
  skip?: number;
  wind?: boolean;        // band C: he is in a leaf blower's wind, and leans into it. A hiccup in there throws him only 0.7 as high
  duckling?: number;     // band C: a lost duckling sits on his hat, for so many seconds
  tail?: boolean;        // band H: the wind is behind him, and a hiccup throws him 1.3 times as high
  wheels?: { roll: number; left: number }; // band H: he has roller skates on: metres that they have rolled, 1..0 of the way that they stay. He cannot bend his knees. His y stays 0: draw him 0.09 m up, on them
  sprinkles?: number;    // band H: 0..4 lots of sprinkles on his hat; with all four a cherry
  train?: { who: Follower; behind: number; up: number; join: number; help: number }[]; // band H: who walks behind him, so many metres, and how high (the snail rides on the cat). join 0..1: it falls in. help 0..1..0: it does its bit (the cat clears pigeons, the duckling peeps at a hole)
  squeak?: number;       // band B: seconds left of the squeaky shoe (20 at first). It is on the foot that had only a sock, and everything hears him coming
}

/** Band F, from 2500 m: what the things there are doing (core/far-f.ts says it, art/far-f.ts draws it). `act` of the thing is 1 while he is on it, or in it. */
export interface FarF {
  len?: number;          // carpet: metres of it that are unrolled
  hikX?: number; wobble?: number; // plank: where he walks on it, metres from its near end; 0..1, how much it swings after somebody hiccuped on it
  who?: 'flute' | 'drum' | 'tuba'; awe?: number; beat?: number; // band: which of them this is; 1 once he has gone over; seconds, the same for all of them, so that they are in step
  spot?: 0 | 1 | 2; press?: number; done?: number; // castle: the star he came down on last, 0..1 how deep it is pressed, and how many of the three are used
  tickle?: number;       // feather: 1 while it is at his nose. `from`, `y`: where it is, metres from the window's left edge and above the pavement
  turn?: number; far?: number; in?: boolean; spat?: number; wrong?: boolean; // revolving: radians; 1 while the arrow is lit (tap now); he is in it; 1..0 after it has put him out; and that was the wrong side
  jets?: [number, number, number]; // fountain, for each frog: up to 0.2 it fills its cheeks, above that its jet, which is in the way
  y?: number; pop?: number; from?: number; // bubble, once it has taken him up: metres from the pavement to its underside; 0..1 through popping; where its pot stands, metres from its front edge now
}
export interface ObstacleView {
  nearly?: NearlyView;   // it is happening with this one
  guest?: number;        // hammock: the same 0..1 while he lies in it. When it has thrown him, squash 1..0 as for every lid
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
  // Version 1.4
  // dog: `act` is 0 until it barks, 1 at the bark, and back to 0 in 0.8 s. Nothing of it is solid
  off?: number;          // pigeons: seconds since they flew up; from then on they are nothing but a picture. cat: seconds since a loud hiccup woke it. It is up at once and runs ahead (x moves); `sat`: seconds since it sat down on what it knocked over, or where it ran out of street
  sat?: number;
  beat?: number;         // sprinkler, once it has begun: seconds into its round of two. It waters the pavement from 0 to 1 (`act` is 1 then, and he slips), and nothing from 1 to 2
  // Version 1.5, band A
  // mattress: `guest` is 0..1 through his lying on it, `at` where; `squash` as for a lid when he came down on it
  at?: number;           // metres from its front edge to where he is, or was, in it
  // cement: `at` where he stands in it now, while he does
  prints?: number[];     // cement: metres from its front edge to each footprint he ever left in wet cement, on this walk and on the ones before
  // newspaper: x is where it is in the air now, on its way to his face; once it is there it is his (HikView.paper). `off`: seconds since it went over him instead, because he had his knees bent
  // parrot: `act` 0..1 through saying its word, once it has begun. It is announced at the edge exactly as the jogger is (GameView.coming has it as 'parrot'), and nobody comes
  // hose: `off` 0..1 while it twitches (the tell), `act` 0..1 pulled tight; only at 1 is it in his way, a line at shin height
  // yawn (the neighbour): `act` 0..1 through his yawn, of which the first third is the breath in. `off` 0..1: the yawn on its way to him, `at` metres to his left
  // cyclist: she is only there once she has rung. x: the back of her back wheel, which is behind him at first, out of the picture. `act` 1..0: the bell. `sat`: seconds since she was past him. `squash` 1..0: he jumped into her way
  // puddle: `squash` 1..0 after he came down in it, `at` where, `act` 0..1 through his slide out of it, which is `slid` metres long past its far end
  slid?: number;
  tall?: boolean;
  // band C. beachball: `y` metres of air under it, `squash` 1..0 since it was on the pavement, `tall`: it is up in a high bounce when it gets to him
  // boom: `act` 0 down, 1 up; `off` 0..1 its bell is going, it is about to come down
  // trampoline: `squash` 1..0 after it threw him, `at` where he came down in it. The garden shed behind it is part of it
  // balloons: `gone` he has them, and the railing stands there alone
  // underpass: `w` all of it, `act` 0..1 while a hic is on its way back, `at` where it came out
  // bags (a neighbour): `act` 0 she holds them out, 0.5 he has them, 1 she is at her own door further on; `off` 0..1 there: she has them back
  // wedding: `at` how far along the table he runs, `act` 0..1 rice in the air, `off` 0..1 he ran into the cake
  pale?: { stride: number; trip: number; fall: number; seen: number; fade: number };
  // yesterday: `pale`: his walk, the stumble before he falls, how far down he is, how far he has lifted his hat to the one who passes, how far gone he is
  beam?: { spot: number; on: number; ok: number; not: number };
  // torch: `beam`: where the light falls (metres from the front edge, minus is towards him), on 0..1 it is on him, ok 0..1 he looked as if nothing was the matter, not 0..1 he did not
  shop?: { ring: number; broken: number; out: number };
  // crystal: `shop`: ring 0..1 the pieces hear him holding, broken 0 or more pieces gone, out 0..1 the shopkeeper comes out (about 0.35: he stays in the door)
  bridge?: { gap: number; warn: number; boat?: number };
  // drawbridge: `bridge`: gap = metres of open water between its halves (in the middle), warn 0..1 it is about to move, boat 0..1 a tug on its way through
  hills?: { x: number; crack: number; pop: number; load: number }[];
  // moles: `hills`: one for each, `x` its front edge in metres from the front of the first, crack 0..1 it is coming, pop 0..1 it is out, load 0..1 he is on it
  sweep?: { near: number; gulp: number };
  // sweeper: `sweep`: near 0..1 close behind him, gulp 0..1 it has him
  // snail: `off` 0..1 it is level with him, and then past; `squash` 1..0 it is in its shell, because he hiccuped beside it
  // scaffold: `squash` 1..0 the planks give, `at` where. What stands on its deck has `y`
  // alarm (a parked car): `act` 1 while its alarm is going (it fades at the end), `off` 0..1 afterwards: it is sorry
  // football: `act` 0..1 while the child's leg goes back (the tell), then -1..0 while it is through. The thing itself is the piece of wall that the child stands on
  ball?: { x: number; y: number; spin: number; back?: boolean }; // the ball in the air: its middle, in metres from the front edge (minus is towards him) and above the pavement. back: he headed it, and it flies home
  mood?: 'cheer' | 'aw'; // the child, for a moment afterwards: he headed it; it went past
  flat?: number;         // a bin or a cone: 0..1 through being knocked flat by the cat. From then on he walks over it. A bin: `asleep` says which bin it was
  // Band B, from 1050 m
  open?: number;         // gate: 0..1, its wings swing away after a loud hiccup. At 1 nothing of it is solid, and he walks through
  heard?: number;        // gate: 0..1 through a hiccup arriving in its horn, for 0.5 s after any that it could hear
  deaf?: number;         // gate: 0..1 through shrugging one off that was too small
  stir?: number;         // pram: 0..1 through turning over at a middling hiccup: one eye comes open, looks at him, and shuts
  awake?: number;        // pram: 0..1, a loud one has woken the baby. It sits up and lets everybody know; that is the end of this walk (fall.by 'pram')
  light?: 'red' | 'green'; // crossing: which man is lit. Red: a car comes down the drive and stands across the pavement
  change?: number;       // crossing: 0..1 through the last second of green, in which the green man flashes: it is about to turn
  car?: number;          // crossing: 0..1, how far the car is out. Under 0.3 it is small and far up the drive with its lamps on; at 1 its bonnet is across the pavement, 0.55 to 2.05 m from the post and 0.8 m high, and solid. When the light is green again it backs away
  tilt?: number;         // seesaw: 1 while it waits, its near end up (0.84 m) and a bin on its far end, which is on the ground; down to -1 in 0.15 s when he has come down on the near end
  fling?: number;        // seesaw: 0..1 through the second in which the bin from its far end flies ahead and out of the picture. Not there: the bin still stands on it
  puff?: number;         // steam: 0..1 through one puff (to 0.3 it rattles, then it is up and down again). flowers: 0..1 as he comes up to the place where he will sneeze: to 0.3 they lean his way and shake their heads, then a yellow cloud is on its way to him
  blown?: number;        // flowers: 1..0 after his sneeze: they lie back the other way, with petals in the air
  wake?: number;         // watchman: 0..1 through starting awake at a hiccup. Asleep, his pole lies across the pavement at `hi`; `lift`: 0..1 through lifting it. At 1 it is up: `lo` is its underside, and he ducks under it
  lift?: number;
  tug?: number;          // lead: 0..1, the dog has seen him and pulls, and the lead is one straight line. The jogger runs 1.6 m behind the dog's nose; `act` is hers, as for a jogger
  glad?: number;         // lead: 0..1..0 after he went over all of it: the dog looks up after him and jumps
  tip?: number;          // trolley: 0..1 through standing on its nose, when it has put him down. `act` is 1 while it rolls, with him in it (HikView.cart) or on by itself after a hic took him out
  swing?: { angle: number; speed: number }; // bucket: radians from straight down, plus is to the right, about a hook 3.2 m over its middle; and -1..1 which way it is moving
  lit?: number;          // stairs: the step that he played last, 0 to 11, and `since` 0..1 since then
  since?: number;
  blow?: { rev: number; on: number }; // blower: 0..1, the machine shakes and is about to blow; 0..1, how hard it blows
  kid?: 0 | 1 | 2;       // scooters: which of the three. bell 1..0: it has rung; whee 0..1..0: he went over, and the child looks up after him
  bell?: number;
  whee?: number;
  wary?: number;         // geese: 0..1, she keeps an eye on him; `act` 0..1: she has turned on him, neck flat, and the children run on. They walk to the right, away from him, so x moves
  shot?: { count: 0 | 1 | 2 | 3; flash?: number; got?: number }; // photo: fingers in the air (3, 2, 1), 0..1 through the flash, 0..1 through holding the picture up
  home?: number;         // duckling, its mother: 0..1, it runs the last metre to her and is under her wing. Not there: it is the lost one
  f?: FarF;              // band F, from 2500 m
  gale?: { blows: number; turn?: number; len?: number }; // wind: -1 against him, 1 from behind. A pole with flags, or (`len`) so many metres of the wind itself. turn: 0..1 it is about to turn
  rolls?: number;        // skates: 0..1 through rolling on without him. Not there: they stand there and wait for somebody
  skin?: { spot: 0 | 1 | 2; hit: number; level: number; done: number }; // drum: the star that he was on last, 0..1 through that landing, 0..3 beats that he was on, 0..3 stars behind him
  set?: { take: number; clap: number; quiet: number; loud: number }; // film: the number on the board; 0..1 it shuts; 0..1 the scene runs; 0..1 he has spoiled it
  deck?: number;         // a lamp post beside the parked cars: how high the road is that it bends down over. `lo` is its underside, from the pavement
  parked?: { kind: 0 | 1 | 2; awake: number; press: number; at: number }; // roofs: one of three parked cars. awake 0..1: he is on it; press 0..1: it dips under him, `at` metres along it
  tune?: { note?: 0 | 1 | 2 | 3; beat: number; hit: number; roll: number }; // icecream: the note that sounds, 0..1 through its beat, a bit (1, 2, 4, 8) for each that he was on, and how far its wheels have turned, radians
  // Band B, from 1310 m
  both?: number;         // otherhik: 0..1 through the hiccup that they share. act: 0..1 he has seen him. y: off the ground
  boy?: { wind: number; beat: number }; // paperboy: the boy himself, beside the way. wind: 0..1 his arm goes back, -1..0 it has thrown. beat: 0..1 through one beat
  bundle?: number; from?: number; // paperboy: one of his bundles, 0..1 through the air, 1..2 since it came down. from: where the boy is, metres from where it will lie
  sway?: number; tipped?: number; // gnomes: 0..1 the first one sways: it wants to go; how many are down, a fraction is one on its way
  swung?: number;        // swing: below 0 radians that it leans towards him; from 0 to 1 through ringing out after it has thrown him
  doors?: number; warn?: number; // bus: 0..1 how far its doors are open; 0..1 through the bell before they shut
  stays?: number;        // drone: seconds that it still means to stay over his head. bonk: 1..0 since he jumped into it. leaves: 0..1 through flying off
  bonk?: number; leaves?: number;
  roll?: { gap: number; dir: 1 | -1 }; // garage: how high its underside is, metres, and whether it is going up or coming down
  queue?: { join: number; tut: number; step: number }; // band I: 0..1 he stands behind them; 0..1 they turn and tut; 0..1 they move up one place
  neon?: { drop: [number, number, number]; flick: [number, number, number] }; // band I: H, I, K: 0..1 down; 0..1 about to go
  nth?: number; awe?: number; // band I, marathon: which of the six bunches, from 0; 0..1 they look up after him
  gum?: { foot: { x: number; y: number }; tight: number; snap?: number }; // band I, gum: a string from the spot to his shoe (metres from the spot, and up); 0..1 it holds him; 0..1 it lets go. Not there: nobody has trodden in it
  kick?: number;         // band I, zebra: 0..1 through the kick. act: 0..1 it has heard him behind it
  owl?: { breath: number; hoot?: number; after: number }; // band I, owl: 0..1 it fills up; 0..1 through the hoot; 0..1 pleased with itself
  busker?: { on: boolean; ready: number; beat?: number; glad?: number; stop?: number }; // band I, musician. on: he walks behind Hik and plays along (otherwise he sits on his case, ready 0..1); beat: in beats; glad, stop: 0..1
  far?: { over: number; done?: number; away?: number; hm?: number; turn?: number; pass?: number; hidden?: boolean }; // band J, from 5100 m: how far each is with what it does, 0..1 (core/far-j.ts)
  greet?: number;        // band I, scarecrow: 0..1, a neighbour lifts a hat to it
  round?: number;        // mower, once it has begun: seconds into its round. On the grass from 0 to MOWER.in, on the pavement (`act` is 1, and it is in the way) from there to MOWER.in + MOWER.out
  post?: { want: number; eat?: number; give?: number; full?: boolean; from: [x: number, y: number] }; // letterbox. want 0..1: it has seen his hat. eat 0..1: the hat goes in. full: it has one inside. give 0..1: the hat comes out of this one and flies back to him. from: where his hat is, metres from its front edge and up
  burst?: number;        // leaves (the wheelbarrow): 1..0 after he touched it; 0 from then on, and it is empty
  string?: { w: number; lo: number; hi: number }; // kite: the string as it is drawn, from the peg at the front edge: so long, so high at the peg and at the far end (metres). `act` 0..1: the wind takes it and it is one straight line; it is straight when he is there
  cure?: { talk: number; verdict?: 'did' | 'didnt' }; // the neighbour with a cure. talk 0..0.9: the finger goes up (to 0.3), then the bubble with the cure in it. He stands at the far end of his fence; the thing is as wide as the fence
  unwrapped?: number;    // squeak (the parcel): 0..1 through opening, once he has walked into it. The shoe is on his foot from then on (hik.squeak)
}

export interface PickupView { fetch?: FetchId; /* one of hers: this is what it is, and id is only what it sounds like ('water' until it has a sound of its own) */ key: number; id: PickupId; x: number; y: number; t: number; taken: number }

export interface HouseView {
  x: number;             // left wall; 3.2 wide, 3.6 tall
  gag: GagId;
  phase: 'behind' | 'waiting' | 'approach' | 'turn' | 'tag' | 'done'; // behind = hopping past behind the roofs
  p: number;             // 0..1 through this phase
  sock?: boolean;        // he has his shoe back
  ready?: number;        // 0..8: how much she has got ready for him (3.1: at 3, 6, 9, 12, 15, 18, 19, 20 wishes)
  climb?: number;        // 1..5: which door of this run it is (3.2). 5 and on: 5
  clap?: number;         // seconds since she began to clap: two doors running under 30 cm
  took?: { id: FetchId; t: number }; // she has got what he brought; seconds since
  bag?: boolean;         // the bin bag that he put down here
  keyCm?: number;        // key to lock now
  resultCm?: number;     // the measurement, once there is one
}

export interface Mark { kind: 'x' | 'o' | 'coneX'; x: number; y?: number; big?: boolean; /* o on a lid; o with a second ring */ strength: number; sleepy?: boolean; edge?: boolean;
  bump?: boolean;        // o only: letting go now would hit something that hangs; draw it broken open at the top
} // edge: its place is beyond the right edge of the screen; it waits there, half size

/** Chalk on the pavement, at x, from his own earlier walks. record: the furthest ever, a line straight across. Version 1.3: last: where the walk before this one ended, an outline of himself sitting there. sitting: the furthest since the game was opened, a thinner line. */
export type ChalkId = 'record' | 'last' | 'sitting';
export interface PavementText { key: string; vars?: Record<string, string | number>; x: number; t: number; style: 'title' | 'place' | 'note' | 'excuse' | 'score' | 'measure' | ChalkId; still?: number; // still: hangs still on the screen, not on the street (the house's note, `miss.*`); 0..1 through its time
  passed?: number;       // chalk only: seconds since he walked over it, on a walk that somebody walks. Not there before
  both?: boolean;        // 'last' only: that walk was also the furthest of this sitting, so no line of that is drawn
}

export interface GameView {
  cut?: number;            // band H: 0..1..0, the page shuts like a clapperboard while he is put back to the beginning of a film scene
  leaves?: number;         // band B: 0..1 through the second in which leaves lie over the whole picture (0: all of them, 1: the last have slid off)
  told?: Told;             // from the fall on
  beat?: { n: number; since?: number }; // somebody else got so many metres (?beat=397, src/app/beat.ts): a flag stands there. since: seconds since he passed it, once
  poster?: { title: string; name: string }; // the small LOST poster that hangs there after a fall; name: '' if the hand has nothing to write there
  home?: HomeView; remembers?: Remembered;
  wished?: { id: WishId; t: number };              // one has come true: on the pavement, crossed out, 1.6 s
  wishes?: { id: WishId | 'neverMind'; done?: boolean; fresh?: boolean }[]; // neverMind: she has let one go; those words hang where it hung. After a fall: her slip. Done: came true in this run, gets crossed out now. Fresh: takes its place. Order: as on the fridge
  tonight?: TonightId;     // what kind of evening it is. The same for the whole run
  after?: { place: PlaceId; tonight?: TonightId; night?: number }; // while he lies there: how the next go will begin, so that it can be drawn in advance
  sights?: SightView[]; rare?: RareView;
  nextDoor?: number;       // evening 'none' only: seconds since the key went in at the wrong house (view.house is that house, gag 'overRoof', phase 'waiting', x its left wall). 0.6 it turns, 1.0 the door opens, Preben; keep him standing at x - 0.45 until his hic at 3.2
  lids?: { x: number; y: number; n: number; t: number }[]; // the number the red pencil writes on a lid as he leaves it
  doorAt?: number;       // where the next door is
  placeFrom?: number; placeTo?: number; // where `place` begins and ends; doors are not at the same metres in every run, and places come in any order
  nextNight?: number;    // the night that `nextPlace` belongs to
  best?: number;           // the record when this go began, if there is one to pass: from the next whole metre on it is a new one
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
  coming?: { id: ObstacleId; in: number; of: number }[]; // still beyond the right edge, seen in so many seconds, of so many that it is announced: a sign at the edge
  nextPlace?: PlaceId;                                // what placeBlend is about
  paused?: number;                                    // seconds since the walk was stopped; the street stands still, only small things may move
  dejaVu?: { x: number; period: number };             // the background repeats three times from x, every `period` metres
  thumb?: { x: number; xEnd: number; down: boolean }; // pencil thumb on the pavement. Press at x, let go at xEnd. After a fall: tap anywhere, "again"
  /** Version 1.3: the excuse of the fall before this walk (key `fall.*`), when the walk began before anybody could have read it. It rides along on a small torn slip of paper, in a corner where nothing is in the way.
   *  t: seconds since this walk began. stays: seconds that it hangs there, 1.8 to 2.4 by the length of the sentence; then it blows away in 0.45 s (calm: it fades), and the field is gone. Not there after a new fall. No rule knows about it.
   *  The same slip says hello when the game is opened by somebody who has a record: key `best`, vars.n his record in metres, from the first picture, for 2.4 s. */
  slip?: { key: string; vars?: Record<string, string | number>; t: number; stays: number };
  /** Version 1.4: a pigeon has his hat. x, y: where the hat is, in the street and above the pavement (it waits ahead of him, at the height of a glass of water; a jump gets it). t: seconds since they took it. back: seconds since it started back to his head, which takes 0.3 s. While this is here he wears none. */
  hat?: { x: number; y: number; t: number; back?: number };
  /** Version 1.5: 0..1, a newspaper is on his face and the street ahead of him cannot be seen. */
  fog?: { thick: number; sees: number; pings: { x: number; y: number; k: number }[] }; // band D: he is in the fog and sees so many metres. pings: where a sound came from, metres, and 0..1 through its ring
  blind?: number;
  /** Tonight's street (docs/BOARD.md): whoever else fell on it, asleep on the pavement below the line that he walks on, small and in grey-blue. A picture and nothing else: no rule knows them. x: metres. name: both halves. tag: the one just ahead of his own best has his name beside him.
   *  since: seconds since he walked past; then he turns over once. */
  others?: { x: number; by: string; key: number; tag?: readonly [string, string]; since?: number }[];
  proud?: number;        // seconds since he walked past one of them: his chin goes up, as over his own chalk
  nobody?: boolean;      // the street without him, for the picture of everybody (src/art/street.ts)
}

export type GameEvent =
  | { type: 'step'; pitch: number; squeak?: boolean }     // pitch 0..1 climbs over the last four. squeak: it is the foot with the new shoe on it (every second step, while it lasts)
  | { type: 'holdStart' } | { type: 'full' }
  | { type: 'hic'; power: number; how: 'own' | 'let' | 'slip' | 'after' | 'echo' | 'house' | 'cone'; big?: boolean; /* from the red zone: the biggest there is */ }
  | { type: 'land'; power: number }
  | { type: 'bounce'; id: ObstacleId; n: number; power: number } | { type: 'big' } | { type: 'startle' }
  | { type: 'hatOn'; n: number } | { type: 'hatLost'; left: number } | { type: 'pavement'; n: number }
  | { type: 'sight'; id: SightId } | { type: 'sightHic'; id: SightId } | { type: 'rare'; id: RareId } // it comes into the picture; it answers his hiccup; it begins
  | { type: 'near'; cm?: number; x?: number } | { type: 'hat' } | { type: 'stumble' }
  | { type: 'bikeFall'; i: number } | { type: 'coneCaught' } | { type: 'lampBend' } | { type: 'joggerHi' } | { type: 'ducks' }
  | { type: 'bark'; hic: boolean } // version 1.4: the dog behind the fence has barked, and it set off his hiccup (now, or when his feet touch) or he held it in
  | { type: 'pigeons'; hat: boolean } | { type: 'hatBack'; caught: boolean } // version 1.4: the pigeons are up, and have his hat with them or not; it is on his head again, because he jumped for it or because they let it go
  | { type: 'skate'; on: boolean; back: boolean; hopped?: boolean } | { type: 'strike'; id: ObstacleId; n: number } // version 1.4: he is on a skateboard, or off it again (hopped: a hiccup took him off); it has bowled something over, the nth of this ride
  | { type: 'sprinkler'; on: boolean } // version 1.4: it begins to water the pavement, or stops
  | { type: 'catOff' } | { type: 'catKnock'; id: ObstacleId } // version 1.4: a loud hiccup woke the cat and it is off; it has knocked the next low thing flat
  | { type: 'gateOpen' } | { type: 'gateDeaf' } // the gate that listens heard a loud one and swings open; or one that was too small
  | { type: 'crossing'; light: 'warn' | 'red' | 'green' } // the pedestrian light: the green man begins to flash, the red man comes on (and a car with him), the green man is back
  | { type: 'seesaw' } // he has come down on the near end of a seesaw, and the bin on its far end is off (a 'bounce' comes with it: the plank throws him on like a lid)
  | { type: 'sneeze' } // the pollen of a flower bed: he sneezes, and is thrown half a metre back, on his feet or in the air
  | { type: 'watchman'; up?: boolean } // a hiccup has woken the night watchman; up: he has his pole in the air
  | { type: 'sofa'; on: boolean } // he has come down on the removal men's sofa and is carried; or they have put him down again (a 'bounce' comes with that: it throws him on like a lid)
  | { type: 'leadTug' } // the dog on the lead has seen him, and pulls
  | { type: 'pramStir' } // the baby in the pram turned over at a middling hiccup. A loud one wakes it, and that is a fall by 'pram'
  | { type: 'trolley'; on: boolean; tipped?: boolean } // he has come down in a shopping trolley and it rolls; or he is out of it again: tipped out at a kerb or when its time was up, or (not tipped) a hic took him out
  /** Version 1.5: one of the further things does what it does. `what` by id. mattress: 'soft' (he came down on it), 'flop' (he walked into it), 'up' (he is on his feet again).
   *  cement: 'wade' (he is in it), 'out'. newspaper: 'face' (it is on his face: he sees nothing), 'over' (it went over him), 'off' (a hiccup blew it off, or it let go).
   *  parrot: 'morning' (it says the jogger's word, from round the corner).
   *  hose: 'twitch' (it moves: the tell), 'tight' (it is pulled tight), 'slack'.
   *  yawn: 'breath' (the neighbour breathes in), 'caught' (he has it), 'over' (he can hiccup again).
   *  cyclist: 'bell' (she rings, behind him), 'passed' (she is past, and he stood still).
   *  puddle: 'slide' (he came down in it, and slides).
   *  beachball: 'land' (it bounces on the pavement).
   *  boom: 'bell' (it is about to come down).
   *  trampoline: 'throw'.
   *  balloons: 'grab', 'away' (his feet are on the pavement, and they are off).
   *  underpass: 'in', 'out'.
   *  bags: 'take', 'back'.
   *  wedding: 'up' (he is on the table), 'plates' (he comes down on it), 'past' (the cake is behind him).
   *  yesterday: 'walks', 'falls' (where the last walk ended), 'past'.
   *  torch: 'light' (it is on him), 'ok', 'not' (he hiccuped in it).
   *  crystal: 'glass' (a loud hic broke one), 'out' (the shopkeeper is on his way), 'door' (there was no time for that: he shouts from the door).
   *  drawbridge: 'bell' (it is about to open), 'over' (he has jumped the water), 'dry' (he has walked across).
   *  moles: 'pop' (one comes up under his feet, and lifts him), 'over' (it was the last).
   *  sweeper: 'comes' (it is behind him), 'gulp' (he stumbled, and it has him), 'out' (he is out at the back, clean, without his hat), 'gone'.
   *  snail: 'level' (it is beside him, and going past).
   *  scaffold: 'up', 'low' (which road he took), 'knock' (his hat on the planks), 'end'.
   *  alarm: 'off' (a loud hic set it off: his own hiccups are twice as high), 'over'.
   *  football: 'windup' (the leg goes back), 'kick', 'header' (he jumped into it, and it flies back), 'miss' (it went past him: nothing). */
  | { type: 'thing'; id: ObstacleId; what: string }
  | { type: 'squeak'; on: boolean } // band B: he has walked into the parcel and has the squeaky shoe on; or its 20 s are over
  | { type: 'post'; back: boolean } // band B: a letterbox has eaten his hat; or the next one has given it back
  | { type: 'leaves' } // band B: he has touched the wheelbarrow, and the leaves are everywhere
  | { type: 'kite'; over: boolean } // band B: he is past the kite string: over its low end, or under it further on
  | { type: 'cure'; phase: 'says' | 'did' | 'didnt' } // band B: the neighbour clears his throat and says what to do; he did it; he did not, and it comes double
  | { type: 'mower'; out: boolean } // band B: the robot mower drives out on the pavement, or back in
  | { type: 'nearly'; id: NearlyId; by: ObstacleId; way: number }
  | { type: 'pickup'; id: PickupId } | { type: 'cureEnd' } | { type: 'sandwichUsed' }
  | { type: 'gate' } | { type: 'gag'; id: GagId; phase: 'turn' | 'tag' } | { type: 'measure'; cm: number }
  | { type: 'fall'; kind: FallKind; by: ObstacleId } | { type: 'restart' }
  | { type: 'place'; place: PlaceId } | { type: 'trick'; id: TrickId; on: boolean } | { type: 'record' }
  // Waves 2 and 3 (names from docs/FUN.md). All optional to send: the sound of these follows the view (sights, rare, wished, wishes, hik.homing, home), so that it cannot come loose from the picture.
  | { type: 'sight'; id: SightId } | { type: 'sightHic'; id: SightId } | { type: 'rare'; id: RareId } | { type: 'wish'; id: WishId } | { type: 'wishes'; ids: WishId[] }
  | { type: 'homing' } | { type: 'lock' } | { type: 'homeIn' } | { type: 'homeHic' }
  // Version 1.3: he walks over the chalk of an earlier walk of his own. See LineEvent.
  | { type: 'line'; id: 'last' | 'sitting'; n: number; both?: boolean };

/** Version 1.3: he walks over the chalk of an earlier walk of his own (PavementText styles 'last' and 'sitting'), on a walk that somebody walks. n: the metres at which it lies. both: the outline of last time is also the furthest of this sitting, because that was the same walk.
 *  Never within 5 m of another one or of the record line, so never in the same second as `record`. The same moment is in the view: that PavementText gets `passed`.
 *  One of GameEvent, so Game.drainEvents() gives it with the others and the sound answers it (src/audio/index.ts). Game.drainLines() still gives the last few by themselves. */
export type LineEvent = Extract<GameEvent, { type: 'line' }>;

// src/art/index.ts exports createArt(): Art
export interface Art {
  // Sizes are CSS pixels; ctx is already scaled for the device pixel ratio. safe = notch and home bar insets.
  render(ctx: CanvasRenderingContext2D, view: GameView, o: { w: number; h: number; safeTop: number; safeBottom: number; calm: boolean; lang: Lang; tr: (key: string, vars?: Record<string, string | number>) => string; /** For a photograph (poster.ts): also in night 3 he walks to the right. */ photo?: boolean }): void;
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
