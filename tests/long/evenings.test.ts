// Every evening and every sentence, played through. The slow half of docs/FUN.md 2.6.
import { expect, it } from 'vitest';
import type { TonightId } from '../../src/contract';
import { TONIGHT } from '../../src/content/tonight';
import { CLUMSY, createBot, PERFECT, type Player } from '../../src/core/bot';
import { createGame, type Game } from '../../src/core/game';
import { FRESH, PHRASES } from '../../src/core/tuning';
import { metAll } from '../play';

function walk(tonight: TonightId | undefined, who: Player, seed: number, seconds: number, each?: (g: Game) => void): Game {
  const g = createGame({ seed, tonight, later: true, rows: true, save: metAll() }), bot = createBot(g, who, seed); g.run.touched = true;
  while (!g.run.fallen && g.run.t < seconds) { bot.play(); g.step(); g.drainEvents(); each?.(g); }
  return g;
}
it.each(TONIGHT.map(t => t.id))('%s: a perfect player is never stopped, ten streets', tonight => {
  for (let seed = 1; seed <= 10; seed++) { const g = walk(tonight, PERFECT, seed, 180); expect(g.run.fallen?.by, `seed ${seed} at ${g.run.body.x.toFixed(0)} m`).toBeUndefined(); }
});
it.each(TONIGHT.filter(t => t.more || t.trick || t.ends || t.opens || t.water || t.boo).map(t => t.id))('%s: the middle go of a clumsy player is 35 to 200 s', tonight => {
  const t = Array.from({ length: 60 }, (_, i) => walk(tonight, CLUMSY, 3 * i + 3, 240).run.t).sort((a, b) => a - b);
  expect(t[30]).toBeGreaterThan(35); expect(t[30]).toBeLessThan(200); // 110 before a near mistake was a gag. Longest when they hurry, because she catches him again and again
});
it('everything the street can say has been said to the perfect player ten times, and he has got past it', () => {
  const met = new Map<string, Set<string>>();
  for (let seed = 101; seed <= 140; seed++) { const g = walk(undefined, PERFECT, seed, 240, h => { for (const q of h.run.live) if (q.phrase && q.passed) (met.get(q.phrase) ?? met.set(q.phrase, new Set()).get(q.phrase)!).add(`${seed} ${Math.round(q.x / 40)}`); }); expect(g.run.fallen?.by, `seed ${seed}`).toBeUndefined(); }
  for (const name of [...Object.keys(PHRASES).filter(n => !PHRASES[n]!.ids.some(id => id in FRESH)), 'row']) expect(met.get(name)?.size ?? 0, name).toBeGreaterThanOrEqual(10); // what is said only further out (version 1.4) is not said ten times in four minutes: tests/further.test.ts walks it
});
