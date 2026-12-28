// For testing, and for the pictures of band B from 1310 m: ?dist=1400&farc=squeak, or squeak.cat for another way of meeting it (the names are in SCENES).
// Puts the things in front of him, alone, touches as the scene says, and does it again. tools/far-shots-c.py films it.
import type { ObstacleId } from '../contract';
import type { Game } from '../core/game';
import { wake, type Live } from '../core/live';
import { spotAt } from '../core/physics';
import { sizeOf } from '../core/sizes';
import { BODY } from '../core/tuning';

/** things: what stands there, and how many metres from his toes its front edge is when it is put down. touches: seconds after that at which a finger comes down, and for how long. own: his own hiccup is left alone. set: what else they need. */
interface Scene { things: [id: ObstacleId, ahead: number][]; touches?: [at: number, hold: number][]; own?: boolean; set?(list: Live[], game: Game): void }
const SCENES: Record<string, Scene> = {
  squeak: { things: [['squeak', 4.2]] }, // he walks into the parcel, and has a new shoe
  'squeak.cat': { things: [['squeak', 2.5], ['cat', 9.5], ['bin', 15]], set: ([, , bin]) => { bin!.cats = true; } }, // and the cat hears him coming
  'squeak.birds': { things: [['squeak', 2.5], ['pigeons', 10], ['bikes', 15.5]] },
  mower: { things: [['mower', 9]], touches: [[1.62, 0.14]], set: ([m]) => { m!.beat = 0.55; } }, // it is out when he gets there, and he hops it
  'mower.grass': { things: [['mower', 9]], set: ([m]) => { m!.beat = 1.7; } }, // it has just gone in: he walks through
  letterbox: { things: [['letterbox', 4], ['letterbox', 10.2]], set: ([, two]) => { two!.gives = true; } }, // the first eats his hat, the second gives it back
  'letterbox.cone': { things: [['letterbox', 3], ['cone', 8], ['letterbox', 12]], touches: [[0.95, 0.3]], set: ([, cone, two]) => { cone!.posted = true; two!.gives = true; } }, // a cone that does not know him
  leaves: { things: [['leaves', 4]] }, // he walks into the wheelbarrow
  'leaves.clean': { things: [['leaves', 6]], touches: [[0.62, 0.45]] }, // and jumps it clean
  kite: { things: [['kite', 7]], touches: [[1.22, 0.14]] }, // early: over its low end
  'kite.under': { things: [['kite', 7]], touches: [[1.5, 0.62]] }, // late: under it with bent knees
  cure: { things: [['cure', 8]], touches: [[1.55, 0.75]] }, // he holds his breath along the fence: a nod
  'cure.not': { things: [['cure', 8]] }, // he does not: it comes double
  stairs: { things: [['stairs', 4]], touches: [0, 1, 2, 3, 4, 5].map(i => [1.0 + i * 0.405, 0.12] as [number, number]) }, // a tap on every other step
  'stairs.walk': { things: [['stairs', 4]] }, // and none: he stubs his toe
  blower: { things: [['blower', 6]], touches: [[1.3, 0.4]] }, // a hiccup in the wind is not much of one
  'blower.hole': { things: [['blower', 6], ['undrawn', 7.4]], touches: [[0.95, 0.62]] }, // hold longer, and the missing pavement is behind him
  'blower.out': { things: [['blower', 6], ['undrawn', 7.4]], touches: [[1.3, 0.2]] },
  scooters: { things: [['scooters', 14], ['scooters', 19.1], ['scooters', 24.2]], touches: [[1.84, 0.22], [2.94, 0.22], [4.04, 0.22]], set: list => list.forEach((q, i) => { q.kid = i as 0 | 1 | 2; q.kinder = !i; }) }, // three quick hops
  'scooters.into': { things: [['scooters', 14], ['scooters', 19.1], ['scooters', 24.2]], set: list => list.forEach((q, i) => { q.kid = i as 0 | 1 | 2; q.kinder = !i; }) },
  bucket: { things: [['bucket', 9]], set: ([q]) => { q!.beat = 0.65; } }, // it swings away, and he walks on
  'bucket.duck': { things: [['bucket', 9]], touches: [[1.75, 0.75]], set: ([q]) => { q!.beat = 1.95; } }, // it comes, and he bends his knees
  'bucket.into': { things: [['bucket', 9]], set: ([q]) => { q!.beat = 1.95; } },
  geese: { things: [['geese', 8]], touches: [[0.55, 0.88]], own: false }, // one long hiccup past the family
  'geese.into': { things: [['geese', 6]] },
  photo: { things: [['photo', 9]], touches: [[1.02, 0.35]] }, // the fingers, the flash, and the picture
  duckling: { things: [['duckling', 4]], touches: [[1.9, 0.3]] }, // band C: up on his hat, and a hiccup with it
  'duckling.home': { things: [['duckling', 2]], touches: [], set: (_, game) => { game.run.duckling = { from: game.run.body.x - 76, t: 9 }; } }, // nearly at its mother's
  paperboy: { things: [['paperboy', 11], ['paperboy', 15], ['paperboy', 19]], touches: [[2.15, 0.1], [3.0, 0.1], [3.85, 0.1]], set: list => list.forEach((q, i) => { q.nth = i; }) }, // three hops in his beat
  steam: { things: [['steam', 8.5]], touches: [[1.2, 0.72]], set: ([q]) => { q!.beat = 1.5 + 0.18 - 8.6 / 4.68; } }, // he lets go on it as it puffs
  'steam.lift': { things: [['steam', 8.5]], set: ([q]) => { q!.beat = 1.5 + 0.18 - 8.6 / 4.68; } },
  swing: { things: [['swing', 7], ['undrawn', 10.8]], touches: [[0.75, 0.3]] }, // down on its seat, and over the hole
  gnomes: { things: [['gnomes', 7]], touches: [[0.62, 0.1]] }, // he tips them, and runs up
  'gnomes.stand': { things: [['gnomes', 7]] },
  fog: { things: [['fog', 3], ['bin', 11], ['lamp', 19.5]], touches: [[1.69, 0.42], [3.9, 0.62]], set: ([, a, b]) => { a!.misty = b!.misty = true; } }, // by ear: over the low one, under the high one
  otherhik: { things: [['otherhik', 7]] },
  'otherhik.bin': { things: [['otherhik', 7.5], ['bin', 5.9]], touches: [[0.45, 1.2]] }, // they cross over a bin
  bus: { things: [['bus', 8]], touches: [[1.75, 1.15]] }, // quiet, all the way through
  'bus.shut': { things: [['bus', 8]], touches: [[1.0, 0.1]] }, // a hiccup in front of it: bell, and the doors
  drone: { things: [['drone', 5], ['kerb', 11.6], ['kerb', 20]], touches: [[2.35, 0.1], [4.12, 0.1]] }, // two small taps under it
  'drone.bonk': { things: [['drone', 5]], touches: [[2, 0.6]] },
  // band H, from 3570 m: ?dist=3680&farc=followers
  followers: { things: [['followers', 5], ['bin', 9], ['bin', 14.5], ['bin', 20]], touches: [[1.42, 0.3], [2.6, 0.3], [3.78, 0.3]] }, // three quiet passes, and it walks behind him
  'followers.all': { things: [['pigeons', 9], ['undrawn', 17]], touches: [[3.45, 0.4]], set: (_, game) => { game.run.train = { who: 3, quiet: 0, loud: false, joined: [9, 9, 0], helped: [9, 9, 9] }; } }, // and what they are good for
  drum: { things: [['drum', 7]], touches: [[1.0, 0.24], [1.98, 0.08], [2.47, 0.08], [2.96, 0.08]] }, // down on it, and a tap on each beat
  'drum.none': { things: [['drum', 7]], touches: [[1.0, 0.24]] },
  'drum.into': { things: [['drum', 7]] },
  roofs: { things: [['roofs', 6], ['lamp', 11.3], ['lamp', 12.4], ['bin', 10.6]], touches: [[0.62, 0.4], [1.95, 0.95]], set: ([, a, b, c]) => { a!.level = b!.level = 'up'; a!.deck = b!.deck = 1.35; c!.level = 'low'; } }, // up on the bonnet, and duck along the roofs
  'roofs.low': { things: [['roofs', 6], ['lamp', 11.3], ['lamp', 12.4], ['bin', 10.6]], touches: [[1.75, 0.35]], set: ([, a, b, c]) => { a!.level = b!.level = 'up'; a!.deck = b!.deck = 1.35; c!.level = 'low'; } }, // or past them
  film: { things: [['film', 3], ['undrawn', 18]], touches: [[2.7, 0.75], [6.9, 0.2]] }, // a loud one, and take 2
  'film.quiet': { things: [['film', 3], ['undrawn', 18]], touches: [[3.55, 0.2]] },
  wind: { things: [['wind', 4], ['undrawn', 10], ['bin', 23]], touches: [[1.38, 0.62], [4.2, 0.3]] }, // short jumps, and then long ones
  'wind.tail': { things: [['wind', 4], ['bin', 10]], touches: [[1.6, 0.25]], set: ([q]) => { q!.tail = true; } },
  skates: { things: [['skates', 4], ['bin', 13], ['undrawn', 24]], touches: [[1.75, 0.35], [3.55, 0.6]] }, // on, and jump everything
  icecream: { things: [['icecream', 7]], touches: [0, 1, 2, 3].map(i => [0.385 + 1 + i * 0.82 - 0.14, 0.14] as [number, number]) }, // four taps on the beat
  'icecream.walk': { things: [['icecream', 7]] },
  // band D, from 2050 m: ?dist=2175&farc=garage (two places meet at 2280 m, and it wants 30 m)
  garage: { things: [['garage', 9]], touches: [[1.72, 0.7]], set: ([q]) => { q!.beat = 4.4 / 2 - 0.35 - 8 / 4.7; } }, // coming down: he ducks under it
  'garage.up': { things: [['garage', 9]], set: ([q]) => { q!.beat = 4.4 - 0.75; } }, // going up: he walks through
};
const REST = 3.4, ROOM = 30;

export function createFarhand(game: Game, what: string): { play(): void } {
  const scene = SCENES[what] ?? SCENES[what.split('.')[0]!] ?? SCENES.squeak!;
  let run = game.run, plan: [number, number][] = [], free = 1.2, key = 3e6, down = false;
  return {
    play() {
      if (game.run !== run) { run = game.run; plan = []; free = 1.2; down = false; }
      const b = run.body, s = run.street.at(b.x + 8);
      s.things.length = 0; s.treats.length = 0; s.zones.length = 0; run.live = run.live.filter(q => q.key > 3e6 || q.mother); run.snacks.length = 0; if (!scene.own) b.clock = Math.min(b.clock, 0.5); // nothing else, and no hiccup of his own
      if (run.fallen || run.visit) { free = run.t + REST; return; }
      if (!plan.length && !down && run.t > free && s.door - b.x > ROOM && !b.flying) {
        const list = scene.things.map(([id, ahead]) => { const x = b.x + BODY.half + ahead; return wake({ key: ++key, id, x, ...sizeOf(id, spotAt(x)), kinder: true }); });
        scene.set?.(list, game); run.live.push(...list); run.touched = true; document.documentElement.dataset.far = String(key); // the pictures wait for this
        plan = (scene.touches ?? []).map(([at, hold]) => [run.t + at, run.t + at + hold]); free = run.t + REST + 6;
      }
      const next = plan[0];
      if (next && !down && run.t >= next[0]) { game.press(); down = true; }
      if (next && down && run.t >= next[1]) { game.release(); down = false; plan.shift(); }
    },
  };
}
