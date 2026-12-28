// The others on tonight's street while he walks it.
import { describe, expect, it } from 'vitest';
import { ANNOUNCED, APART, chosen, createOthers } from '../src/app/others';
import type { Sleeper } from '../src/app/board-wire';

const at = (...metres: number[]): Sleeper[] => metres.map((m, i) => ({ id: `s${i}`, name: [i, i] as const, metres: m, by: 'bin', rank: metres.length - i }));
describe('whoever lies there while he walks', () => {
  it('is never more than three in a picture eight metres wide, and the one ahead of his best is always among them', () => {
    const all = at(...Array.from({ length: 200 }, (_, i) => 3 + i * 0.7)), { list, rival } = chosen(all, 60.2);
    for (let x = 0; x < 140; x += 0.5) expect(list.filter(s => s.metres > x && s.metres < x + 8).length).toBeLessThanOrEqual(3);
    for (let i = 1; i < list.length; i++) expect(list[i]!.metres - list[i - 1]!.metres).toBeGreaterThanOrEqual(APART); expect(rival!.metres).toBeCloseTo(60.4, 5); expect(list).toContain(rival); expect(chosen(all, undefined).rival).toBeUndefined();
  });
  it('is announced one at a time, counted down, and answered once', () => {
    const o = createOthers(at(5, 21, 23, 60)), seen: string[] = []; let passed = 0;
    for (let x = 0, t = 0; x < 70; x += 0.05, t += 0.0125) { if (o.walk(x, t) === 'past') passed++; const s = o.said, k = s ? `${s.kind} ${'who' in s ? s.who.id : ''}` : '-'; if (seen.at(-1) !== k) seen.push(k); if (s?.kind === 'ahead') { expect(s.metres).toBeLessThanOrEqual(ANNOUNCED); expect(s.metres).toBeGreaterThan(0); } }
    expect(seen.filter(s => s !== '-')).toEqual(['ahead s1', 'past s1', 'ahead s3', 'past s3']); expect(passed).toBe(2); expect(o.since('s1', 99)).toBeGreaterThan(80); expect(o.since('nobody', 9)).toBeUndefined();
  });
  it('says nothing on an empty street, and nothing about somebody he was carried past', () => { const none = createOthers([]); none.walk(10, 1); expect(none.said).toBeUndefined(); const o = createOthers(at(10, 40)); o.walk(0, 0); o.walk(30, 0.02); expect(o.since('s0', 0.1)).toBeGreaterThan(50); });
});
