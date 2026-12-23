// What is on the screen may not come or go in one step.
import { expect, it } from 'vitest';
import type { GameView } from '../src/contract';
import { GHOST } from '../src/core/tuning';
import { emptyStreet, pass, put, until } from './play';

/** Metres from the left edge to where the next place begins. */
const seam = (v: GameView): number => v.streetW * (1 - v.placeBlend);

it('at a door the old place scrolls out of the picture; it is not switched off', () => {
  const g = emptyStreet(150); until(g, () => g.view().placeBlend > 0.1);
  let was = seam(g.view()), change = 0;
  pass(g, 6, () => {
    const v = g.view(), now = seam(v);
    if (v.place === 2) { expect(Math.abs(now - was)).toBeLessThan(0.1); was = now; } else if (!change) { change = 1; expect(was).toBeLessThan(-0.6); expect(v.placeBlend).toBe(0); }
  });
  expect(change).toBe(1);
});
it('the false twin stays until it is out of the picture, too', () => {
  const g = emptyStreet(100), q = put(g, 'kerb', g.run.body.x + 3); q.ghost = GHOST.apart; q.harmless = true;
  until(g, () => !g.run.live.includes(q));
  expect(q.x + GHOST.apart + q.w).toBeLessThan(g.view().camX);
});
