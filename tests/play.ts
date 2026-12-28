// Helpers: a street with only what a test puts on it, and time that passes.
import type { GameEvent, ObstacleId, PickupId } from '../src/contract';
import { createBot, type Player } from '../src/core/bot';
import { createGame, type Game, type GameOptions } from '../src/core/game';
import { wake, type Live } from '../src/core/live';
import { sizeOf } from '../src/core/sizes';
import type { Street } from '../src/core/street';
import type { Stretch } from '../src/core/stretch';
import type { Foothold } from '../src/core/way';
import { airTime, spotAt } from '../src/core/physics';
import { BODY, KINDER, STEP } from '../src/core/tuning';
import { createProgress, type Progress } from '../src/core/run';

/** A game in which he has just landed at `dist`, with nothing on the street. */
export function emptyStreet(dist = 0, options: Partial<GameOptions> = {}): Game {
  const g = createGame({ seed: 5, dist, begins: dist > 2000 ? dist : undefined, ...options });
  while (g.run.body.flying) g.step();
  clear(g);
  g.drainEvents();
  return g;
}
/** Somebody who has met all the hard things. For anybody else the first of each stands alone, and that street is easier. */
export const metAll = (): Progress => ({ ...createProgress(), met: [...KINDER.first] });
/** Nothing that the generator planned will ever come to life. */
export function clear(g: Game): void {
  for (const x of [g.run.body.x, g.run.body.x + 120]) {
    const s = g.run.street.at(x);
    s.things.length = 0; s.treats.length = 0;
  }
  g.run.live = []; g.run.snacks = [];
}
let keys = 900000;
export function put(g: Game, id: ObstacleId, x: number): Live {
  const q = wake({ key: ++keys, id, x, ...sizeOf(id, spotAt(x)) });
  g.run.live.push(q);
  return q;
}
export function offer(g: Game, id: PickupId, x: number, y: number): void {
  g.run.snacks.push({ key: 1, id, x, y, wasX: x, wasY: y, t: 0, taken: 0 });
}
export function pass(g: Game, seconds: number, each?: () => void): GameEvent[] {
  const all: GameEvent[] = [];
  for (let i = 0, n = Math.round(seconds / STEP); i < n; i++) { g.step(); all.push(...g.drainEvents()); each?.(); }
  return all;
}
export function until(g: Game, done: () => boolean, longest = 30): GameEvent[] {
  const all: GameEvent[] = [];
  for (let i = 0; i < longest / STEP && !done(); i++) { g.step(); all.push(...g.drainEvents()); }
  if (!done()) throw new Error('it never happened');
  return all;
}
/** Holds for so many seconds and lets go. */
export function hold(g: Game, seconds: number): GameEvent[] {
  g.press();
  const events = [...g.drainEvents(), ...pass(g, seconds)];
  g.release();
  return [...events, ...g.drainEvents()];
}
export const hics = (events: GameEvent[]): Extract<GameEvent, { type: 'hic' }>[] => events.filter((e): e is Extract<GameEvent, { type: 'hic' }> => e.type === 'hic');
/** Lets a player walk until he falls or has come far enough. */
export function play(seed: number, who: Player, far: number): Game {
  const g = createGame({ seed }), bot = createBot(g, who, seed * 7);
  g.run.touched = true;
  while (!g.run.fallen && g.run.body.x < far) { bot.play(); g.step(); g.drainEvents(); }
  return g;
}
/** The touches of the way that the generator found, played on the real game; the last release may be `off` seconds early or late. As tests/long/fair.test.ts does it. */
export function replay(street: Street, { start: from, things, treats }: Stretch, way: Foothold, off = 0): string | undefined {
  const g = emptyStreet(5), { run } = g, list: { press: number; release: number }[] = [];
  for (let f: Foothold | undefined = way; f?.before; f = f.before) if (!f.own) list.unshift({ press: f.press, release: f.hop.t - (f.hop.late ?? 0) });
  if (off && list.length) list[list.length - 1]!.release += off;
  run.street = street; run.live = things.map(wake); run.touched = true;
  for (const t of [...things, ...treats]) run.seen.add(t.key);
  Object.assign(run.body, { x: from, clock: from > 0 ? street.head : 0, sinceLand: 0 });
  const start = run.t, end = off ? way.hop.t + airTime(way.hop.height) / 2 : Math.max(way.land + 4, (Math.max(...things.map(t => t.x + t.w), from) - from) / street.speed(from) * 1.15 + 1), /* version 1.5: what is walked through (a yawn, a parrot, a newspaper) can stand long after the last landing */ goal = things.length ? Math.max(...things.map(t => t.x + t.w - (t.id === 'jogger' ? 6 : 0))) + BODY.half : from;
  for (let down = false; run.t - start < end && !run.fallen; g.step()) {
    const t = run.t - start, next = list[0];
    if (next && !down && t >= next.press) { g.press(); down = true; }
    if (next && down && t >= next.release) { g.release(); down = false; list.shift(); }
    if (!off && !next && run.body.x > goal) return undefined;
  }
  if (run.gags.length) return `${run.gags[0]} at ${run.body.x.toFixed(1)} m`;
  if (run.fallen) return `${run.fallen.by} at ${run.body.x.toFixed(1)} m`;
  return off ? undefined : `stopped at ${run.body.x.toFixed(1)} m, before ${goal.toFixed(1)} m`;
}
