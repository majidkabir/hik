// What she wants fetched can be reached by somebody who does everything right, and is never in the way.
import { describe, expect, it } from 'vitest';
import { WISHES } from '../../src/content/wishes';
import { createBot, PERFECT } from '../../src/core/bot';
import { createGame } from '../../src/core/game';
import { createProgress } from '../../src/core/run';
import { createRandom } from '../../src/core/random';
import { wisher } from '../../src/core/wisher';

const N = 60, AFTER = 3; // streets; seconds
describe.each(WISHES.filter(w => w.fetch))('$id', ({ id, fetch }) => {
  it(`in ${N} streets`, () => {
    let there = 0, got = 0, fell = 0;
    for (let seed = 1; seed <= N; seed++) {
      const save = { ...createProgress(), firstDone: true, walks: 5, lids: 9, list: [[id, 0]] as [typeof id, number][] };
      const g = createGame({ seed: seed * 13, save, later: true, dist: fetch!.from && 355 }), bot = createBot(g, PERFECT, seed, wisher(0, createRandom(seed)));
      g.run.touched = true;
      let at = Infinity, x = Infinity;
      while (!g.run.fallen && g.run.t < 140 && g.run.t < at + AFTER) {
        bot.play(); g.step(); g.drainEvents();
        for (const q of g.run.snacks) if (q.fetch) x = q.x;
        if (g.run.body.x > x + 1 && at === Infinity) { there++; at = g.run.t; if (g.run.carry) got++; }
      }
      if (g.run.fallen && at < Infinity) fell++;
    }
    console.log(`${id}: there ${there}, taken ${got}, fell after it ${fell}`);
    expect(there).toBeGreaterThan(N * 0.6); expect(got / there).toBeGreaterThan(0.9); expect(fell).toBe(0);
  });
});
