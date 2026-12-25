// Plays the real game (src/core) with the test bot until something worth a picture happens. For the two pictures of the shop window that show what playing looks like.
import type { GameView, PlaceId } from '../src/contract';
import { createBot, PERFECT } from '../src/core/bot';
import { createGame } from '../src/core/game';
import { createProgress } from '../src/core/run';
import { STEP } from '../src/core/tuning';

/** way: where his feet have been in the last second and a half, [x, y]; next: where they go from here until he comes down. */
export interface Moment { view: GameView; way: [number, number][]; next: [number, number][]; seed: number }
export interface Wanted { from: number; to: number; last?: number; opens: PlaceId; showy?: boolean; is(v: GameView): boolean; /** And then nobody lets go, until this. */ on?(v: GameView): boolean }

/** Street after street, from so many metres to so many; `last`: the last figure of the number, then. The same seed is always the same moment. `skip`: not the first one that fits. */
export function find(w: Wanted, skip = 0, from = 1, to = 6000): Moment {
  for (let seed = from; seed < to; seed++) {
    const game = createGame({ seed, dist: w.from, save: { ...createProgress(), firstDone: true, walks: 9, lids: 9 }, opens: w.opens, later: true }), bot = createBot(game, w.showy ? { ...PERFECT, showy: 1 } : PERFECT, seed), way: [number, number][] = [];
    for (let i = 0; i < 60 / STEP; i++) {
      bot.play(); game.step(); if (i % 2) continue; const v = game.view(); if (v.hik.fall || v.dist >= w.to) break;
      way.push([v.hik.x, v.hik.y]); if (way.length > 90) way.shift();
      if ((w.last === undefined || Math.floor(v.dist) % 10 === w.last) && w.is(v)) { if (skip-- > 0) break; if (w.on) for (let k = 0; k < 200; k++) { const q = game.view(); if (q.hik.fall || !q.hik.holding) break; if (w.on(q)) return { view: q, way, next: [], seed }; game.step(); } const next: [number, number][] = [], hic = v.hik.sinceHic; for (let k = 0; k < 200; k++) { bot.play(); game.step(); const q = game.view().hik; if (q.mode !== 'air' || q.sinceHic < hic) break; next.push([q.x, q.y]); } return { view: v, way, next, seed }; }
    }
  }
  throw new Error('No such moment. Has a rule in src/core changed?');
}
