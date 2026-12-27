// Walks on tonight's street through everything that lies between a thumb and the game: fingers, session, loop. With pauses, lost fingers and slow pictures.
import type { GameAudio } from '../src/contract';
import { createFingers } from '../src/app/input';
import { createLoop } from '../src/app/loop';
import { createSession } from '../src/app/session';
import type { Screen } from '../src/app/screens';
import { createBot, type Player } from '../src/core/bot';
import { createRandom, type Random } from '../src/core/random';
import { createShared, type SharedGame, type Walk } from '../src/core/shared';

export interface Played { walk: Walk; ms: number; paused: number; pauses: number; metres?: number }
export interface Who { bot?: Player; seed: number; calm?: boolean; most?: number; on?: (game: SharedGame, now: number) => void }

/** One walk. `calm`: nothing happens to the phone. */
export function walkIt(night: number, { bot, seed, calm, most = 72_000 }: Who): Played {
  const r = createRandom(seed), game = createShared(night, { letters: () => 20 }), audio = { unlock() {}, setOn() {}, suspend() {}, resume() {}, events() {}, frame() {} } satisfies GameAudio;
  const wants: boolean[] = [], hand = { get run() { return game.run; }, press() { wants.push(true); }, release() { wants.push(false); } };
  const player = bot && createBot(hand as unknown as SharedGame, bot, seed * 7 + 1), loop = createLoop(() => { player?.play(); game.step(); });
  let page: Screen | undefined, clock = 1000 + 500 * r(), paused = 0, pauses = 0, next = clock + 300 * r(), down = false;
  const start = clock, screens = { show(s: Screen | undefined) { page = s; }, back() { page = undefined; }, top() {}, tell() {}, get open() { return !!page; }, get deep() { return false; }, get pausing() { return page === 'pause'; } };
  const session = createSession({ game, audio, loop, screens, feel() {}, keep() {}, between() {}, words: () => undefined }), fingers = createFingers(session);
  loop.start(clock);
  const { walk } = game;
  const touch = (d: boolean, at: number): void => { if (d) fingers.down(1, at); else fingers.up(1, at, !calm && r() < 0.05); };
  while (!walk.ending && walk.steps < most) {
    const dt = calm ? 1000 / 60 : r() < 0.01 ? 400 * r() : 4 + 30 * r();
    if (!player) while (next < clock + dt) { down = !down; touch(down, next); if (!calm && r() < 0.03) { fingers.down(2, next); fingers.up(1, next + 1); fingers.up(2, next + 2); down = false; } next += down ? 30 + 900 * r() * r() : 60 + 1500 * r(); }
    clock += dt; session.tick(clock);
    for (const d of wants.splice(0)) touch(d, clock);
    if (r() < 0.02) session.view(clock); // looking at it changes nothing
    if (!calm && !walk.ending && r() < 0.002) {
      const from = clock, holding = r() < 0.5; pauses++;
      if (r() < 0.5) session.stop(clock); else { fingers.forget(); session.away(clock, clock); down = false; }
      for (const n = 2 + 60 * r(); clock < from + n * 16;) { clock += 16; session.tick(clock); }
      session.here(clock, clock);
      if (page) { session.carryOn(clock, holding); if (holding) { fingers.forget(); fingers.down(1, clock); down = true; } }
      if (next < clock) next = clock + 200 * r();
      paused += clock - from;
    }
  }
  return { walk, ms: clock - start, paused, pauses, metres: walk.ending?.metres };
}
export const dice = (seed: number): Random => createRandom(seed);
