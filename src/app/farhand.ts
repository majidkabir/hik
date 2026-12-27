// For testing, and for the pictures: ?far=mattress, or ?far=mattress.flop for another way of meeting it (the names are in SCENES). Puts the thing in front of him, alone, touches as the scene says, and does it again.
import type { ObstacleId } from '../contract';
import type { Game } from '../core/game';
import { wake, type Live } from '../core/live';
import { spotAt } from '../core/physics';
import { sizeOf } from '../core/sizes';
import { BODY } from '../core/tuning';

/** ahead: metres from his toes to its front edge when it is put down. touches: seconds after that at which a finger comes down, and for how long. own: his own hiccup is left alone. set: what else it needs. */
interface Scene { id: ObstacleId; ahead?: number; touches?: [at: number, hold: number][]; own?: boolean; set?(q: Live, game: Game): void }
const upstairs = (q: Live, game: Game): void => { for (const [id, d, level] of [['kerb', 5, 'low'], ['bin', 6, 'up']] as const) game.run.live.push(wake({ key: q.key + d / 10, id, x: q.x + d, ...sizeOf(id, spotAt(1700)), level, asleep: id === 'bin' })); };
const SCENES: Record<string, Scene> = {
  mattress: { id: 'mattress', ahead: 5.2, touches: [[0.74, 0.1]] }, 'mattress.flop': { id: 'mattress', ahead: 4.5 }, 'mattress.over': { id: 'mattress', ahead: 5, touches: [[0.25, 0.75]] },
  football: { id: 'football', ahead: 8, touches: [[1.17, 0.1]] }, 'football.miss': { id: 'football', ahead: 8 },
  puddle: { id: 'puddle', ahead: 4.6, touches: [[0.55, 0.1]] }, 'puddle.walk': { id: 'puddle', ahead: 4.6 },
  cyclist: { id: 'cyclist', ahead: 2 }, 'cyclist.jump': { id: 'cyclist', ahead: 2, touches: [[1.9, 0.1]] },
  yawn: { id: 'yawn', ahead: 5.5, own: true },
  hose: { id: 'hose', ahead: 5, touches: [[0.9, 0.12]] }, 'hose.trip': { id: 'hose', ahead: 5 },
  parrot: { id: 'parrot', ahead: 9 },
  cement: { id: 'cement', ahead: 4 }, 'cement.hop': { id: 'cement', ahead: 4, touches: [[0.55, 0.3]] },
  newspaper: { id: 'newspaper', ahead: 7 }, 'newspaper.hic': { id: 'newspaper', ahead: 7, touches: [[1.9, 0.1]] },
  // band G
  wedding: { id: 'wedding', ahead: 5, touches: [[1.42, 0.6]] }, 'wedding.cake': { id: 'wedding', ahead: 5 },
  yesterday: { id: 'yesterday', ahead: 6 },
  torch: { id: 'torch', ahead: 10, touches: [[1.15, 1.1]] }, 'torch.not': { id: 'torch', ahead: 10, touches: [[1.5, 0.2]] },
  crystal: { id: 'crystal', ahead: 13, touches: [[0.05, 0.6], [1.62, 0.5]] }, 'crystal.quiet': { id: 'crystal', ahead: 10, touches: [[1.0, 0.25]] }, 'crystal.hit': { id: 'crystal', ahead: 13, touches: [[0.05, 0.6]] },
  drawbridge: { id: 'drawbridge', ahead: 7, set: q => { q.beat = 2.55; }, touches: [[1.15, 0.45]] }, 'drawbridge.wide': { id: 'drawbridge', ahead: 7, set: q => { q.beat = 1.95; }, touches: [[0.95, 0.6]] }, 'drawbridge.shut': { id: 'drawbridge', ahead: 7, set: q => { q.beat = 0.65; } }, 'drawbridge.out': { id: 'drawbridge', ahead: 7, set: q => { q.beat = 1.95; } },
  moles: { id: 'moles', ahead: 5 }, 'moles.hole': { id: 'moles', ahead: 5, set: (q, game) => { game.run.live.push(wake({ key: q.key + 0.5, id: 'undrawn', x: q.x + q.w + 0.3, w: 3.6, lo: 0, hi: 0 })); } }, 'moles.hop': { id: 'moles', ahead: 5, touches: [[0.6, 0.2]] },
  sweeper: { id: 'sweeper', ahead: 1, set: (q, game) => { game.run.live.push(wake({ key: q.key + 0.5, id: 'kerb', x: q.x + 9, w: 0.3, lo: 0, hi: 0.2 })); } }, 'sweeper.hop': { id: 'sweeper', ahead: 1, touches: [[1.8, 0.2]], set: (q, game) => { game.run.live.push(wake({ key: q.key + 0.5, id: 'kerb', x: q.x + 9, w: 0.3, lo: 0, hi: 0.2 })); } },
  snail: { id: 'snail', ahead: 1 }, 'snail.shy': { id: 'snail', ahead: 1, touches: [[1.2, 0.1]] },
  // band C
  scaffold: { id: 'scaffold', ahead: 5, touches: [[1.75, 0.6]], set: upstairs }, 'scaffold.low': { id: 'scaffold', ahead: 5, touches: [[0.85, 1.0]], set: upstairs },
  bags: { id: 'bags', ahead: 5.5, touches: [[2.0, 0.8]] },
  underpass: { id: 'underpass', ahead: 6, touches: [[2.0, 0.35]] },
  balloons: { id: 'balloons', ahead: 5.5, touches: [[1.0, 0.12]] }, 'balloons.hole': { id: 'balloons', ahead: 5.5, touches: [[1.0, 0.2]], set: (q, game) => { game.run.live.push(wake({ key: q.key + 0.5, id: 'undrawn', x: q.x + 1, w: 3.2, lo: 0, hi: 0 })); } },
  trampoline: { id: 'trampoline', ahead: 5.5, touches: [[0.7, 0.2]] }, 'trampoline.walk': { id: 'trampoline', ahead: 5.5 }, 'trampoline.shed': { id: 'trampoline', ahead: 5.5, touches: [[0.2, 0.85]] },
  boom: { id: 'boom', ahead: 8, set: q => { q.beat = 1; }, touches: [[1.45, 1]] }, 'boom.up': { id: 'boom', ahead: 8, set: q => { q.beat = 2.5; } }, 'boom.hit': { id: 'boom', ahead: 8, set: q => { q.beat = 1; } },
  beachball: { id: 'beachball', ahead: 9, touches: [[1.24, 0.36]] }, 'beachball.high': { id: 'beachball', ahead: 9, set: q => { q.tall = true; } }, 'beachball.hit': { id: 'beachball', ahead: 9 },
  alarm: { id: 'alarm', ahead: 6.5, touches: [[0.35, 0.6]], own: true }, 'alarm.quiet': { id: 'alarm', ahead: 6.5, touches: [[0.6, 0.12]] },
};
const REST = 3.2, ROOM = 22;

export function createFarhand(game: Game, what: string): { play(): void } {
  const scene = SCENES[what] ?? SCENES[what.split('.')[0]!] ?? SCENES.mattress!;
  let run = game.run, plan: [number, number][] = [], free = 1.2, key = 2e6, down = false;
  return {
    play() {
      if (game.run !== run) { run = game.run; plan = []; free = 1.2; down = false; }
      const b = run.body, s = run.street.at(b.x + 8);
      s.things.length = 0; s.treats.length = 0; s.zones.length = 0; if (!scene.own) b.clock = Math.min(b.clock, 0.5); // nothing else, and no hiccup of his own
      if (run.fallen || run.visit) { free = run.t + REST; return; }
      if (!plan.length && !down && run.t > free && s.door - b.x > ROOM && !b.flying) {
        const x = b.x + BODY.half + (scene.ahead ?? 5), q = wake({ key: ++key, id: scene.id, x, ...sizeOf(scene.id, spotAt(x)), kinder: true });
        scene.set?.(q, game); run.live.push(q); run.touched = true; document.documentElement.dataset.far = String(key); // the pictures wait for this (tools/far-shots.py)
        plan = (scene.touches ?? []).map(([at, hold]) => [run.t + at, run.t + at + hold]); free = run.t + REST + 2;
      }
      const next = plan[0];
      if (next && !down && run.t >= next[0]) { game.press(); down = true; }
      if (next && down && run.t >= next[1]) { game.release(); down = false; plan.shift(); }
    },
  };
}
