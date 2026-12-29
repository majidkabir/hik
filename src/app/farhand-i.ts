// For testing, and for the pictures of band I from 4000 m: ?dist=4300&fari=scarecrow, or owl.jump for another way of meeting it (the names are in SCENES).
// Puts the things in front of him, alone, touches as the scene says, and does it again. tools/far-shots-c.py films it with --param fari.
import type { ObstacleId } from '../contract';
import type { Game } from '../core/game';
import { wake, type Live } from '../core/live';
import { spotAt } from '../core/physics';
import { sizeOf } from '../core/sizes';
import { neonBeat } from '../core/far-i';
import { BODY } from '../core/tuning';

/** things: what stands there, and how many metres from his toes its front edge is when it is put down. touches: seconds after that at which a finger comes down, and for how long. own: his own hiccup is left alone. set: what else they need. */
interface Scene { things: [id: ObstacleId, ahead: number][]; touches?: [at: number, hold: number][]; own?: boolean; set?(list: Live[], game: Game): void }
const SCENES: Record<string, Scene> = {
  musician: { things: [['musician', 5]], touches: [[2.6, 0.3]] },
  owl: { things: [['owl', 5], ['bin', 12]], touches: [[2.05, 0.55]] }, // one hoot, and then only the thumb
  cold: { things: [['cold', 3], ['bin', 10]], touches: [[1.4, 0.55]], own: true }, // three breaths, a bin in the calm, and two at once
  zebra: { things: [['zebra', 7]], touches: [[0.9, 0.95]] }, // he holds it in until its tail is behind him
  'zebra.kick': { things: [['zebra', 7]], touches: [[1.15, 0.1]] },
  gum: { things: [['gum', 4], ['bin', 9.2]], touches: [[1.0, 0.5]] }, // he treads in it, and lets go a little sooner
  queue: { things: [['queue', 7]], touches: [[0.52, 0.89]] }, // over all six
  'queue.join': { things: [['queue', 5]], touches: [[2.3, 0.2]] }, // he stands in it, and then he does not
  neon: { things: [['neon', 13]], touches: [[2.45, 0.22]], set: ([q]) => { q!.beat = neonBeat(4.68, 0); } }, // over the H; the others come down behind him
  'neon.two': { things: [['neon', 13]], touches: [[2.05, 0.58]], set: ([q]) => { q!.beat = neonBeat(4.68, 1); } },
  'neon.none': { things: [['neon', 13]], set: ([q]) => { q!.beat = neonBeat(4.68, 2); } },
  marathon: { things: [0, 1, 2, 3, 4, 5].map(i => ['marathon', 11 + i * 10.6] as [ObstacleId, number]), touches: [0, 1, 2, 3, 4].map(i => [1.0 + i * 1.86, 0.72] as [number, number]), set: list => list.forEach((q, i) => { q.nth = i; }) },
  arcade: { things: [['arcade', 4], ['bin', 10], ['cone', 16.5]], touches: [[1.45, 0.4], [2.95, 0.3]] }, // up on the ceiling, over a bin and a cone, and down again
  'arcade.hit': { things: [['arcade', 4], ['bin', 11]] },
  scarecrow: { things: [['scarecrow', 6]] },
  // band J
  statue: { things: [['statue', 7]], touches: [[0.75, 0.42]] }, lampsabed: { things: [['lampsabed', 8]], touches: [[0.55, 0.75]] }, moon: { things: [['moon', 7]], touches: [[1.15, 0.8]] }, hand: { things: [['hand', 8]], touches: [[0.95, 0.42]] },
  everything: { things: [['everything', 9]], touches: [[0.7, 0.9]] }, preben: { things: [['preben', 8]], touches: [[1.3, 0.9]] }, desk: { things: [['desk', 8]], touches: [[0.85, 0.5]] }, eraser: { things: [['eraser', 2]] }, joggerwalks: { things: [['joggerwalks', 7]] }, house: { things: [['house', 8]] },
};
const REST = 3.4, ROOM = 30;

export function createFarhand(game: Game, what: string): { play(): void } {
  const scene = SCENES[what] ?? SCENES[what.split('.')[0]!] ?? SCENES.scarecrow!;
  let run = game.run, plan: [number, number][] = [], free = 1.2, key = 5e6, down = false;
  return {
    play() {
      if (game.run !== run) { run = game.run; plan = []; free = 1.2; down = false; }
      const b = run.body, s = run.street.at(b.x + 8);
      s.things.length = 0; s.treats.length = 0; s.zones.length = 0; run.live = run.live.filter(q => q.key > 5e6); run.snacks.length = 0; if (!scene.own) b.clock = Math.min(b.clock, 0.5); // nothing else, and no hiccup of his own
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
