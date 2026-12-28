// Whatever a real phone does between two steps, the server walks the same walk: "again" with a finger that stays down, three languages, pictures in between, a finger that gets lost.
import { describe, expect, it } from 'vitest';
import { CLUMSY, createBot, PRACTISED } from '../../src/core/bot';
import { createRandom } from '../../src/core/random';
import { createShared, rerun, RULES, type Walk } from '../../src/core/shared';
import { NIGHT } from './phone';

const N = Number(process.env.WALKS ?? 24);
/** Widths as they come from the lettering of a language: nothing that the server knows. */
const LETTERS = [undefined, (k: string) => 0.3 * k.length, (k: string) => 2 + (k.length % 5) * 1.7];
describe('the same end on the phone and on the server', () => {
  for (const [i, letters] of LETTERS.entries()) it(`lettering ${i}`, () => {
    let walks = 0; const bad: unknown[] = [];
    for (let seed = 1; walks < N; seed++) {
      const random = createRandom(seed * 77 + i), night = NIGHT + (seed % 9) - 4, ended: Walk[] = [], g = createShared(night, { letters, ends: w => { ended.push(w); } });
      for (let go = 0; go < 3; go++) {
        const walk = g.walk, bot = createBot(g, seed % 2 ? CLUMSY : PRACTISED, seed * 10 + go), stop = 1500 + 3000 * random();
        while (!walk.ending) {
          if (walk.steps < stop) bot.play(); else if (g.run.finger) g.release();
          if (random() < 0.3) g.view(random()); if (random() < 0.3) { g.drainEvents(); g.drainLines(); }
          if (random() < 0.0004) g.leave(); if (random() < 0.0003) { g.bank(); g.newSitting(); }
          g.step();
        }
        const end = { ...walk.ending }, again = rerun(night, RULES, walk.touches, walk.steps); walks++;
        if (!again.ok || again.metres !== end.metres || again.by !== end.by) bad.push({ seed, go, night, steps: walk.steps, end, again });
        const way = Math.floor(random() * 3), wait = Math.floor(random() * 300); // again: with a finger that stays, one that lets go at once, or one that was too early
        if (way === 2) { g.press(); for (let k = 0; k < 400 && g.walk === walk; k++) g.step(); g.release(); } else { for (let k = 0; k < 200 + wait; k++) { g.step(); g.view(0.5); } g.press(); if (way) g.release(); }
        expect(g.walk).not.toBe(walk);
      }
    }
    expect(bad).toEqual([]);
  }, 300_000);
});
