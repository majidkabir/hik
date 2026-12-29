// Band J, from 5100 m: a new thing every 150 to 300 m, all the way to 7000, and there is a way through all of it.
import { describe, expect, it } from 'vitest';
import { createBot, PERFECT } from '../src/core/bot';
import { createGame } from '../src/core/game';
import { createProgress } from '../src/core/run';
import { FRESH, FRESH_IDS, KINDER, SIZE } from '../src/core/tuning';
import { emptyStreet, pass, put } from './play';

const J = ['statue', 'lampsabed', 'moon', 'hand', 'joggerwalks', 'everything', 'preben', 'desk', 'eraser', 'house'] as const;
/** From his own door, by somebody who has met everything before these. */
const walk = (seed: number, to: number): { met: Map<string, number>; at: number; by?: string } => {
  const known = [...new Set([...KINDER.first, ...FRESH_IDS])].filter(id => !(J as readonly string[]).includes(id));
  const g = createGame({ seed, later: true, save: { ...createProgress(), firstDone: true, walks: 30, lids: 30, met: known } }), b = createBot(g, PERFECT, seed), met = new Map<string, number>();
  while (g.run.body.x < to && !g.run.fallen) { b.play(); g.step(); g.drainEvents(); for (const q of g.run.live) if (!met.has(q.id)) met.set(q.id, Math.round(q.x)); }
  return { met, at: g.run.body.x, by: g.run.fallen?.by };
};
describe('beyond 5000 m', () => {
  it('each begins where it is said, one after the other', () => { const at = J.map(id => FRESH[id]!.from); expect(at).toEqual([...at].sort((a, b) => a - b)); expect(at[0]).toBeGreaterThan(5000); at.forEach((x, i) => { if (i) expect(x - at[i - 1]!).toBeLessThanOrEqual(300); }); });
  it('whoever walks all the way meets every one of them soon after it begins, and can get past it', () => {
    const w = Array.from({ length: 4 }, (_, k) => walk(300 + k * 7, 7300)), whole = w.filter(x => !x.by); expect(w.filter(x => (J as readonly string[]).includes(x.by ?? '')), 'fell on one of them').toEqual([]); expect(whole.length).toBeGreaterThanOrEqual(2);
    for (const { met } of whole) for (const id of J) { expect(met.has(id), id).toBe(true); expect(met.get(id)! - FRESH[id]!.from, id).toBeLessThan(300); }
  }, 200_000);
  it('the moon and Preben: under them with bent knees', () => { for (const id of ['moon', 'preben'] as const) { const g = emptyStreet(5340); put(g, id, g.run.body.x + 3); g.press(); pass(g, 1.15); expect(g.run.fallen, id).toBeUndefined(); expect(SIZE[id].lo).toBeGreaterThan(0.6); } });
  it('the eraser, the jogger and the house are in nobody\'s way, and the eraser gives up', () => { for (const id of ['eraser', 'joggerwalks', 'house'] as const) { const g = emptyStreet(5340), q = put(g, id, g.run.body.x + 2); pass(g, 3); expect(g.run.fallen?.by, id).not.toBe(id); if (id === 'eraser') { expect(q.x + q.w).toBeLessThan(g.run.body.x); pass(g, 4); expect(g.run.live.includes(q)).toBe(false); } } });
});
