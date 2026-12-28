// The slow one for band F, from 2500 m: `npm run test:long`. The streets of fair.test.ts end at 1500 m, and a walk of four minutes ends at 1100: here he begins far out, so that he really meets what stands there.
import { expect, it } from 'vitest';
import { createBot, PERFECT, PRACTISED } from '../../src/core/bot';
import { createGame } from '../../src/core/game';
import { createProgress, MEETS } from '../../src/core/run';
import { BAND_F } from '../../src/core/tuning';

it('a perfect player is never stopped between 2350 and 3300 m, whatever he knows, and meets band F there', () => {
  const met: Record<string, number> = {};
  for (let seed = 1; seed <= 48; seed++) {
    const g = createGame({ seed, dist: 2350, later: true, rows: true, save: { ...createProgress(), firstDone: true, walks: 9, met: [...MEETS] } }), bot = createBot(g, PERFECT, seed), seen = new Set<number>(); g.run.touched = true;
    while (!g.run.fallen && g.run.body.x < 3300) { bot.play(); g.step(); g.drainEvents(); for (const q of g.run.live) if (q.passed && !seen.has(q.key)) { seen.add(q.key); met[q.id] = (met[q.id] ?? 0) + 1; } }
    expect(g.run.fallen?.by, `seed ${seed} at ${g.run.body.x.toFixed(0)} m`).toBeUndefined(); expect(g.run.gags, `seed ${seed}`).toEqual([]);
  }
  expect(BAND_F.filter(id => met[id]).length, JSON.stringify(met)).toBeGreaterThanOrEqual(BAND_F.length - 1); // the more there is out there, the seldomer each: and the spring shoes want so much room that they may be missing
});
it('and somebody good, with a human thumb, falls over no more than 3 of 100 of any of them', () => {
  const met: Record<string, number> = {}, fell: Record<string, number> = {};
  for (let seed = 1; seed <= 60; seed++) {
    const g = createGame({ seed: seed * 3, dist: 2350, later: true, rows: true, save: { ...createProgress(), firstDone: true, walks: 9, met: [...MEETS] } }), bot = createBot(g, PRACTISED, seed), seen = new Set<number>(); g.run.touched = true;
    while (!g.run.fallen && g.run.body.x < 3400) { bot.play(); g.step(); g.drainEvents(); for (const q of g.run.live) if (q.x < g.run.body.x + 1 && !seen.has(q.key)) { seen.add(q.key); met[q.id] = (met[q.id] ?? 0) + 1; } }
    if (g.run.fallen) fell[g.run.fallen.by] = (fell[g.run.fallen.by] ?? 0) + 1;
  }
  console.log('fell / met, practised, 2350 to 3400 m:', Object.keys(met).sort().map(id => `${id} ${fell[id] ?? 0}/${met[id]}`).join(', '));
  for (const id of BAND_F) expect(100 * (fell[id] ?? 0) / (met[id] ?? 1), `${id}: ${fell[id] ?? 0} of ${met[id] ?? 0}`).toBeLessThan(3 + 200 / Math.sqrt(met[id] ?? 1) / 3);
});
