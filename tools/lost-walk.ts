// Real walks for the posters: the real game, played by the test bot until he falls. Used by lost-check.mjs (text) and lost-posters.ts (pictures).
import type { ObstacleId, RareId, Told, TonightId, WishId } from '../src/contract';
import { WISHES } from '../src/content/wishes';
import { TONIGHT } from '../src/content/tonight';
import { createBot, type Player } from '../src/core/bot';
import { createGame } from '../src/core/game';
import { createRandom, pickOne } from '../src/core/random';
import { createProgress } from '../src/core/run';
import { GAG_ORDER, STEP } from '../src/core/tuning';
import { wisher } from '../src/core/wisher';
import { createAlbum, type MomentId, type Shot } from '../src/app/moments';

export interface Asked { tonight?: TonightId; rare?: RareId; by?: ObstacleId; list?: WishId[]; good?: boolean; dist?: number; pic?: MomentId }
export interface Walk { told: Told; shots: Shot[] }
/** Somebody who has played for a while: a save, an evening and a player drawn from the seed. */
export function walk(seed: number, ask: Asked = {}): Walk | undefined {
  const r = createRandom(seed * 7919 + 13), save = { ...createProgress(), firstDone: true, walks: 9, lids: 9, best: 60 + Math.floor(r() * 400), notes: GAG_ORDER.slice(0, Math.floor(r() * 13)) };
  save.wishes = WISHES.map(w => w.id).filter(() => r() < 0.4).slice(0, 15);
  const left = WISHES.map(w => w.id).filter(id => !save.wishes.includes(id)), list = ask.list ?? [0, 1, 2].map(() => pickOne(r, left)); save.list = [...new Set(list)].map((id): [WishId, number] => [id, 0]);
  const tonight = ask.tonight ?? (r() < 0.25 ? undefined : pickOne(r, TONIGHT).id), rares: RareId[] = ['late', 'gust', 'lampWalk', 'horse', 'friend', 'hand'], rare = ask.rare ?? (r() < 0.3 ? pickOne(r, rares) : undefined);
  const who: Player = ask.pic === 'belly' || ask.pic === 'waltz' ? { reaction: 0.32, shaky: 0.09, lapse: 0.1, lapseBy: 0.28, brave: true, showy: 0 } : ask.good || r() < 0.4 ? { reaction: 0.2, shaky: 0.03, lapse: 0.03, lapseBy: 0.28, brave: true, showy: r() < 0.6 ? 0.7 : 0 } : { reaction: 0.25, shaky: 0.065, lapse: 0.06, lapseBy: 0.28, brave: true, showy: r() < 0.3 ? 0.5 : 0 };
  const game = createGame({ seed: seed * 31 + 5, save, dist: ask.dist, tonight, rare: ask.dist === undefined && tonight !== 'swapped' && tonight !== 'none' ? rare : undefined, later: true, rows: true }), bot = createBot(game, who, seed, r() < 0.5 ? wisher(0.03, r) : undefined), album = createAlbum();
  game.press(); game.release();
  for (let i = 0; i < 200 / STEP; i++) {
    bot.play(); game.step(); game.drainEvents();
    if (i % 5 === 0) album.look(game.view());
    const f = game.run.fallen;
    if (f && f.t > 1.6) { const v = game.view(); album.look(v); const shots = album.shots().filter(s => !ask.pic || s.id === ask.pic); return !shots.length || (ask.by && v.told!.by !== ask.by) ? undefined : { told: structuredClone(v.told!), shots }; }
  }
  return undefined;
}
