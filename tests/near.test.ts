// Version 1.12: what people really meet, at the distances that they really walk.
import { describe, expect, it } from 'vitest';
import { createBot, PERFECT } from '../src/core/bot';
import { createGame, type Game } from '../src/core/game';
import { createProgress } from '../src/core/run';
import { createShared } from '../src/core/shared';
import { FRESH, FRESH_IDS } from '../src/core/tuning';

const met = (g: Game, upto: number): Set<string> => { const ids = new Set<string>(); for (let x = 0; x < upto;) { const s = g.run.street.at(x); for (const t of s.things) if (t.x < upto) ids.add(t.id); x = s.door; } return ids; };
const kinds = (streets: Game[], upto: number): { each: number; all: number } => { const list = streets.map(g => met(g, upto)); return { each: list.reduce((n, s) => n + s.size, 0) / list.length, all: new Set(list.flatMap(s => [...s])).size }; };
describe('something new for everybody', () => {
  it('half of them before 600 m, for everybody', () => { const at = FRESH_IDS.map(id => FRESH[id]!.from); expect(Math.min(...at)).toBe(120); expect(at.filter(x => x <= 600).length).toBeGreaterThanOrEqual(at.length * 0.45); });
  it('and whoever goes on always has something new before him, out to 4900 m', () => { const at = [600, ...FRESH_IDS.map(id => FRESH[id]!.from).filter(x => x > 600)].sort((a, b) => a - b); expect(at.at(-1)).toBeGreaterThan(4900); at.forEach((x, i) => { if (i) expect(x - at[i - 1]!, `after ${at[i - 1]} m`).toBeLessThanOrEqual(300); }); });
  it('ten nights of tonight\'s street: thirty kinds of things within 700 m and more, where there were eighteen', () => { const k = kinds(Array.from({ length: 10 }, (_, i) => createShared(20816 + i)), 700); expect(k.all).toBeGreaterThanOrEqual(30); expect(k.each).toBeGreaterThanOrEqual(15); });
  it('and on his own street, for somebody who knows none of them', () => { const k = kinds(Array.from({ length: 10 }, (_, i) => createGame({ seed: 77 + i * 991, save: { ...createProgress(), walks: 20, lids: 20, firstDone: true, excuses: ['a'] }, dist: 0, later: true })), 700); expect(k.all).toBeGreaterThanOrEqual(30); expect(k.each).toBeGreaterThanOrEqual(14); });
  it('nothing new before he has learnt to walk', () => { const g = createGame({ seed: 5, firstRun: true }); expect([...met(g, 110)].filter(id => (FRESH_IDS as string[]).includes(id))).toEqual([]); });
  it('and there is a way through all of it: a perfect player, 24 nights, 1000 m', () => { let there = 0; for (let k = 0; k < 24; k++) { const g = createShared(20900 + k), b = createBot(g, PERFECT, k); while (!g.walk.ending && g.run.body.x < 1000) { b.play(); g.step(); g.drainEvents(); } if (!g.walk.ending) there++; } expect(there).toBeGreaterThanOrEqual(22); });
});
