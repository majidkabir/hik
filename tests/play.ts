// Helpers: a street with only what a test puts on it, and time that passes.
import type { GameEvent, ObstacleId } from '../src/contract';
import { createGame, type Game, type GameOptions } from '../src/core/game';
import { wake, type Live } from '../src/core/live';
import { sizeOf } from '../src/core/sizes';
import { spotAt } from '../src/core/physics';
import { STEP } from '../src/core/tuning';

/** A game in which he has just landed at `dist`, with nothing on the street. */
export function emptyStreet(dist = 0, options: Partial<GameOptions> = {}): Game {
  const g = createGame({ seed: 5, dist, ...options });
  while (g.run.body.flying) g.step();
  clear(g);
  g.drainEvents();
  return g;
}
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
