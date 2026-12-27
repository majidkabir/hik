// For testing, and for the pictures of band F, from 2500 m: ?dist=2600&farf=walkway, or walkway.bin for another way of meeting it (the names are in SCENES).
// Puts the things in front of him, alone, touches as the scene says, and does it again. tools/far-shots-c.py films it (--what farf).
import type { ObstacleId } from '../contract';
import { createBot, PERFECT } from '../core/bot';
import { beltOf } from '../core/belts';
import type { Game } from '../core/game';
import { wake, type Live } from '../core/live';
import { spotAt } from '../core/physics';
import { sizeOf } from '../core/sizes';
import { BAND, BODY } from '../core/tuning';

/** things: what stands there, and how many metres from his toes its front edge is when it is put down. touches: seconds after that at which a finger comes down, and for how long. own: seconds after that at which his own hiccup is due. bot: a perfect player does the rest. set: what else they need. */
interface Scene { things: [id: ObstacleId, ahead: number][]; touches?: [at: number, hold: number][]; own?: number; bot?: boolean; set?(list: Live[], game: Game): void }
const SCENES: Record<string, Scene> = {
  springs: { things: [['springs', 4], ['bin', 13], ['lamp', 24]], bot: true },
  castle: { things: [['castle', 6]] }, 'castle.taps': { things: [['castle', 6]], touches: [[1.9, 0.05], [2.5, 0.05], [3.05, 0.05]] },
  feather: { things: [['feather', 6]] },
  revolving: { things: [['revolving', 6]], bot: true }, 'revolving.wrong': { things: [['revolving', 5]] },
  band: { things: [['band', 9.5], ['band', 16], ['band', 24.3]], bot: true, set: list => list.forEach((q, i) => { q.who = (['flute', 'drum', 'tuba'] as const)[i]!; ({ w: q.w, hi: q.hi } = BAND[q.who]); }) },
  fountain: { things: [['fountain', 8]], bot: true, set: ([q]) => { q!.beat = 0.2; } }, 'fountain.wet': { things: [['fountain', 8]], set: ([q]) => { q!.beat = 0.2; } },
  bubble: { things: [['bubble', 5]], own: 1.2 }, // his own hiccup comes in it, and he goes up until it pops
  'bubble.bin': { things: [['bubble', 5], ['bin', 9.5]], touches: [[0.95, 0.3], [2.2, 0.05]] }, // up in it, over a bin, and a touch
  plank: { things: [['plank', 5]], touches: [[0.9, 1.15]] }, // held in all the way across
  'plank.off': { things: [['plank', 5]], own: 1.6 }, // and not
  carpet: { things: [['carpet', 8]], own: 0.5 },
  walkway: { things: [['walkway', 5]] },
  'walkway.bin': { things: [['walkway', 5], ['bin', 15.8]], touches: [[2.02, 0.4]] },
};
const REST = 3.4, ROOM = 34;

export function createFarhand(game: Game, what: string): { play(): void } {
  const scene = SCENES[what] ?? SCENES[what.split('.')[0]!] ?? SCENES.walkway!;
  let run = game.run, plan: [number, number][] = [], free = 1.2, key = 4e6, down = false, own = Infinity;
  const bot = createBot(game, PERFECT, 3);
  return {
    play() {
      if (game.run !== run) { run = game.run; plan = []; free = 1.2; down = false; }
      const b = run.body, s = run.street.at(b.x + 8);
      s.things.length = 0; s.treats.length = 0; s.zones.length = 0; run.live = run.live.filter(q => q.key > 4e6); run.snacks.length = 0;
      if (run.t < own) b.clock = Math.min(b.clock, 0.5); // nothing else, and no hiccup of his own but where the scene wants one
      else if (!b.flying) { b.clock = 9; own = Infinity; }
      if (run.fallen || run.visit) { free = run.t + REST; return; }
      if (!plan.length && !down && run.t > free && s.door - b.x > ROOM && !b.flying) {
        const list = scene.things.map(([id, ahead]) => { const x = b.x + BODY.half + ahead; return wake({ key: ++key, id, x, ...sizeOf(id, spotAt(x)), kinder: true }); });
        scene.set?.(list, game); run.live.push(...list); s.belts = list.flatMap(q => beltOf(q) ?? []); run.touched = true; document.documentElement.dataset.far = String(key); // the pictures wait for this
        plan = (scene.touches ?? []).map(([at, hold]) => [run.t + at, run.t + at + hold]); own = scene.own === undefined ? Infinity : run.t + scene.own; free = run.t + REST + 6;
      }
      if (scene.bot) { bot.play(); return; }
      const next = plan[0];
      if (next && !down && run.t >= next[0]) { game.press(); down = true; }
      if (next && down && run.t >= next[1]) { game.release(); down = false; plan.shift(); }
    },
  };
}
