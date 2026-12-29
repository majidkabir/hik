// Who is a thumb? Simulated unsteady ones must never be taken for a machine, and the perfect player in the repository always (src/core/hands.ts).
import { describe, expect, it } from 'vitest';
import { CLUMSY, createBot, PERFECT, PRACTISED, type Player } from '../src/core/bot';
import { createRandom } from '../src/core/random';
import { HANDS, isCopy, watchHands, type Look } from '../src/core/hands';
import { createShared, keepStreets, nightOf, RULES, startRerun, type Walk } from '../src/core/shared';
import { put, read, START, toBytes, type Touch } from '../src/core/tape';
import { walkIt } from './shared-play';

const NIGHT = nightOf(Date.UTC(2027, 1, 3, 20)), open = keepStreets();
function walk(who: Player, seed: number, most = 24_000): Walk { const g = createShared(NIGHT), bot = createBot(g, who, seed); while (!g.walk.ending && g.walk.steps < most) { bot.play(); g.step(); g.drainEvents(); } return g.walk; }
function look(w: Walk, strict = true): Look { const h = watchHands(strict); startRerun(NIGHT, RULES, w.touches, w.steps, open, h.watch).go(Infinity); return h.look(); }
const list = (w: Walk): Touch[] => read(toBytes(w.touches)!)!;

describe('the perfect player', () => {
  it('is seen when it matters', () => expect(look(walk(PERFECT, 1)).reasons).toContain('planned'));
  it('and unsteady thumbs are not taken for one', () => { for (let i = 1; i < 9; i++) { const l = look(walk(i % 2 ? CLUMSY : PRACTISED, i * 13)); expect(l.reasons, JSON.stringify(l)).toEqual([]); expect(l.numbers.planned ?? 0).toBeLessThan(0.7); } });
  it('nor thumbs that do anything', () => { for (let i = 1; i < 60; i++) expect(look(walkIt(NIGHT, { seed: i }).walk).reasons).toEqual([]); });
});
it('a machine that taps like a clock is seen at once', () => {
  const bytes: number[] = [], at = { ...START }; for (let i = 60; i < 6000; i += 60) { put(bytes, at, { step: i, down: true }); put(bytes, at, { step: i + 9, down: false }); }
  const h = watchHands(false); h.watch(createShared(NIGHT), 0, read(bytes)!); expect(h.look().reasons).toEqual(['even']);
});
it('somebody else\'s walk is known again, also when the thumb is made to tremble', () => {
  const his = list(walk(PRACTISED, 5)), r = createRandom(2), trembling = his.map(t => ({ ...t, step: t.step + Math.round(4 * r() - 2) }));
  expect(isCopy(his, his)).toBe(1); expect(isCopy(trembling, his)).toBeGreaterThan(HANDS.copied.part);
  for (let i = 0; i < 6; i++) expect(isCopy(list(walk(PRACTISED, 100 + i)), his)).toBeLessThan(HANDS.copied.part);
});
it('a machine that only ever touches the glass for a moment is seen as well', () => {
  const bytes: number[] = [], at = { ...START }; for (let i = 60, k = 0; i < 3000; i += 90 + 7 * (k++ % 9)) { put(bytes, at, { step: i, down: true }); put(bytes, at, { step: i + k % 3, down: false }); }
  const h = watchHands(false); h.watch(createShared(NIGHT), 0, read(bytes)!); expect(h.look().reasons).toContain('short');
});
