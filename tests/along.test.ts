// Where everybody lies on the picture of tonight's street.
import { describe, expect, it } from 'vitest';
import { along, type Ground, thin } from '../src/app/along';
import type { Sleeper } from '../src/app/board-wire';

const ground: Ground = { half: () => 50, slip: 75, single: false, unit: 1 };
const people = (metres: number[]): Sleeper[] => metres.map((m, i) => ({ id: String(i), name: [i % 64, i % 64] as const, metres: m, by: 'bin', rank: 0 })).sort((a, b) => b.metres - a.metres).map((s, i) => ({ ...s, rank: i + 1 }));
const many = (n: number, far: number): Sleeper[] => people(Array.from({ length: n }, (_, i) => Math.round(far * ((i + 1) / n) ** 3 * 100) / 100));

describe('the picture of the street', () => {
  it('is only a gate when nobody is out', () => { const a = along('tonight', [], 0, ground); expect(a.people).toEqual([]); expect(a.wide).toBeGreaterThan(a.gate); });
  it('keeps the order in which they lie, and nobody lies on anybody else, also at the same metre', () => {
    for (const list of [people([3]), people([3, 3]), people([3, 3, 3, 3, 3, 3, 3, 3]), many(47, 260), many(47, 4000), many(600, 9000)]) for (const g of [ground, { ...ground, single: true }]) {
      const { people: at } = along('tonight', list, list.length, g);
      for (let i = 1; i < at.length; i++) { expect(at[i]!.x).toBeGreaterThan(at[i - 1]!.x); expect(at[i]!.s.metres).toBeGreaterThanOrEqual(at[i - 1]!.s.metres); }
      for (const a of at) for (const b of at) if (a !== b && (a.row === b.row || a.bed || b.bed)) expect(Math.abs(a.x - b.x)).toBeGreaterThanOrEqual(a.half + b.half - 0.01);
    }
  });
  it('has the last one at the gate and the first three in bed, at the far end', () => {
    const { people: at, gate } = along('tonight', many(47, 260), 47, ground); expect(at[0]!.last).toBe(true); expect(at[0]!.s.rank).toBe(47); expect(at[0]!.x - gate).toBeLessThan(120); expect(at.slice(-3).map(p => p.bed)).toEqual([3, 2, 1]); expect(at.filter(p => p.bed)).toHaveLength(3);
    expect(along('ever', many(47, 260), 47, ground).people.every(p => !p.bed)).toBe(true); // those are statues
  });
  it('jumps over what is empty: fifty people on 4000 m are a dozen screens and not a kilometre', () => {
    const { wide, between } = along('tonight', many(50, 4000), 50, ground); expect(wide / 390).toBeLessThan(26); expect(between.filter(b => b.metres).length).toBeGreaterThanOrEqual(1);
    const two = along('tonight', people([4, 4000]), 2, ground); expect(two.wide).toBeLessThan(1000); expect(two.between).toEqual([{ x: expect.any(Number), metres: 3996 }]);
  });
  it('shows some of five thousand, says how many it leaves out, and leaves out nobody near him', () => {
    const all = many(5000, 3000), sent = [...all.slice(0, 50), ...all.slice(50).filter((_, i) => i % 40 === 0), ...all.slice(2995, 3006), all[4999]!].filter((s, i, a) => a.indexOf(s) === i).sort((a, b) => a.rank - b.rank), { people: at, between, wide } = along('tonight', sent, 5000, ground, 3001);
    expect(at.length).toBeLessThanOrEqual(100); expect(at.length + between.reduce((a, b) => a + (b.more ?? 0), 0)).toBe(5000); for (let r = 2996; r <= 3006; r++) expect(at.some(p => p.s.rank === r), String(r)).toBe(true); expect(at[0]!.s.rank).toBe(5000); expect(wide / 390).toBeLessThan(64);
    expect(thin(all.slice(0, 40), undefined)).toHaveLength(40);
  });
});
