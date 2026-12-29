// The pace since 1.14, and a little more since 1.15: the further he gets, the faster he goes. The old tests look at each thing at the old pace; this walks the whole street at the new one.
import { describe, expect, it } from 'vitest';
import { createBot, PERFECT } from '../src/core/bot';
import { streetWidth } from '../src/core/camera';
import { createGame } from '../src/core/game';
import { walkSpeed } from '../src/core/physics';
import { createProgress } from '../src/core/run';
import { CAMERA, FRESH_IDS } from '../src/core/tuning';

describe('the further he gets, the faster he goes', () => {
  it('slow at the door, 5 m/s at 600 m, and always a little more', () => {
    expect(walkSpeed(0)).toBeCloseTo(3, 2); expect(walkSpeed(100)).toBeLessThan(3.8); expect(walkSpeed(600)).toBeGreaterThan(5); expect(walkSpeed(5000)).toBeGreaterThan(6.4); expect(walkSpeed(20000)).toBeLessThan(6.9);
    for (let x = 0; x < 7000; x += 50) expect(walkSpeed(x + 50)).toBeGreaterThan(walkSpeed(x));
  });
  it('and there are always 1.2 seconds of street before him, on a street that never gets too small to see him', () => { for (let x = 0; x < 9000; x += 100) { const w = streetWidth(x); expect(w * (1 - CAMERA.hik) / walkSpeed(x)).toBeGreaterThan(1.19); expect(w).toBeLessThan(9.6); } });
  it('there is a way through all of it: 70 km from 500 to 7000 m, and every thing met on the way', () => {
    let metres = 0, falls = 0; const met = new Set<string>();
    for (let k = 0; k < 100; k++) {
      const from = 500 + (k * 337) % 6500, g = createGame({ seed: 900 + k * 7, dist: from, later: true, save: { ...createProgress(), firstDone: true, walks: 30, lids: 30 } }), b = createBot(g, PERFECT, k);
      while (g.run.body.x < from + 700 && !g.run.fallen) { b.play(); g.step(); g.drainEvents(); for (const q of g.run.live) met.add(q.id); }
      metres += g.run.body.x - from; if (g.run.fallen) falls++;
    }
    expect(metres).toBeGreaterThan(65_000); expect(falls, 'more than one in 14 km is too many').toBeLessThanOrEqual(5); /* 230 walks, 158 km: 7 falls; 6 with the easier street of 1.14 */ expect(FRESH_IDS.filter(id => !met.has(id)).length).toBeLessThan(FRESH_IDS.length * 0.25);
  }, 300_000);
});
