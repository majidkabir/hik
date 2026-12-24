// For testing: ?nearly=waltz, or waltz.2 for one drawing of it, or down (nobody hiccups, and he looks). Puts the thing where it nearly goes wrong, touches at the wrong moment, and does it again.
import type { NearlyId, ObstacleId } from '../contract';
import type { Game } from '../core/game';
import { wake } from '../core/live';
import { NEARLY_IDS } from '../core/nearly';
import { airTime, hicHeight, spotAt, upSpeed } from '../core/physics';
import { sizeOf } from '../core/sizes';
import { BODY, HIC, JOGGER } from '../core/tuning';

const HAPPENS: Record<NearlyId, ObstacleId[]> = { belly: ['barrier', 'crossout', 'bin'], waltz: ['jogger'], look: ['undrawn'], duckling: ['ducks'], ear: ['lamp'] };
const DELAY = 1.1, REST = 1.6, ROOM = 16; // seconds of street before the touch, and after everything; metres that it all takes

export function createStagehand(game: Game, what: string): { play(): void } {
  const [name, way] = what.split('.'), id = NEARLY_IDS.find(n => n === name) ?? 'look', never = name === 'down';
  let plan: { press: number; release: number } | undefined, run = game.run, round = 0, key = 1e6, free = 0;

  function put(): void {
    const b = run.body, v = run.street.speed(b.x), thing = HAPPENS[id][round++ % HAPPENS[id].length]!, size = sizeOf(thing, spotAt(b.x), id === 'duckling' ? v : undefined);
    const hold = id === 'duckling' ? HIC.full : id === 'belly' && size.hi <= 1 ? 0.3 : 0.55, height = hicHeight(hold), up = upSpeed(height), letGo = b.x + v * (DELAY + hold);
    const rises = (y: number): number => (up - Math.sqrt(Math.max(0, up * up - 2 * HIC.gravity * y))) / HIC.gravity, lands = letGo + v * airTime(height), late = DELAY + hold + airTime(height) * 0.72;
    const x = id === 'belly' ? letGo + v * rises(size.hi - 0.28) + BODY.half : id === 'waltz' ? b.x + v * late + BODY.half + JOGGER.speed * late : id === 'duckling' ? lands - 0.15 - size.w : id === 'ear' ? letGo + 0.05 - size.w : letGo - v * 0.12;
    run.live.push(wake({ key: ++key, id: thing, x, ...size }));
    plan = never ? undefined : { press: run.t + DELAY, release: run.t + DELAY + hold };
  }
  return {
    play() {
      if (game.run !== run) { run = game.run; plan = undefined; free = 0; }
      const b = run.body, s = run.street.at(b.x + 8);
      s.things.length = 0; s.treats.length = 0; s.zones.length = 0; b.clock = Math.min(b.clock, 1); // nothing else, and no hiccup of his own
      if (run.fallen || run.visit) { free = run.t + REST; return; }
      if (run.nearly && way) run.nearly.way = +way;
      if (run.nearly || plan || b.flying || run.live.some(q => q.x + q.w > b.x - 1)) free = Math.max(free, run.t + REST);
      if (!plan && run.t > free && s.door - b.x > ROOM) put();
      if (!plan) return;
      if (run.t >= plan.press && !b.holding && !b.flying) game.press();
      if (run.t >= plan.release) { game.release(); plan = undefined; }
    },
  };
}
