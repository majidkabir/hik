import { runs } from '../src/core/things';
import { describe, expect, it } from 'vitest';
import type { ObstacleId, TrickId } from '../src/contract';
import { createStreet } from '../src/core/street';
import type { Stretch } from '../src/core/stretch';
import { hangs } from '../src/core/things';
import { Pace } from '../src/core/pace';
import { BODY, DROP, GAP, GHOST, NIGHT, TRICK, WASHING_HOLE, WASHING_KERB } from '../src/core/tuning';

function walk(seed: number, far: number, first = false): Stretch[] {
  const street = createStreet(seed, { firstRun: first }), out: Stretch[] = [];
  for (let x = 0; x < far; x = out[out.length - 1]!.door) out.push(street.at(x));
  return out;
}
const streets = Array.from({ length: 60 }, (_, i) => walk(i + 1, 1500)), all = streets.flat();
const where = (s: Stretch): string => `${s.from} m`;

it('the same seed gives the same street, in whatever order it is asked for', () => {
  const a = createStreet(42), b = createStreet(42), far = b.at(1400);
  expect(a.at(10)).toEqual(b.at(10)); expect(a.at(1400)).toEqual(far);
  expect(createStreet(43).at(100).things).not.toEqual(a.at(100).things);
});

it('is the same street when it is made a little at a time, and is ready long before he gets there', () => {
  const a = createStreet(9), b = createStreet(9);
  for (let x = 0; x < 900; x += 0.12) { b.at(x); b.prepare(x); if (b.at(x).door - x < 25) expect(b.ready(x + 25)).toBe(true); }
  for (const x of [10, 100, 300, 800]) expect(b.at(x)).toEqual(a.at(x));
});
it('a second go gets to the point: something that counts within 5 s, most of the time', () => {
  const first = Array.from({ length: 200 }, (_, i) => { const s = createStreet(i + 1, { again: true }), { things } = s.at(0); return DROP.time + new Pace(0, s.speed).timeAt(things[1]!.x - BODY.half); }).sort((a, b) => a - b);
  expect(first[100]).toBeLessThan(5);
});

describe('the rules of section 6', () => {
  it('begins every stretch with a kerb as a gift', () => {
    for (const s of all) expect(s.things.filter(t => t.gift).map(t => [t.id, t === s.things[0]])).toEqual([['kerb', true]]);
  });
  it('leaves the last 10 m before a door clear', () => {
    for (const s of all) for (const t of s.things) if (t.id !== 'jogger') expect(t.x + t.w, `${t.id}, ${where(s)}`).toBeLessThanOrEqual(s.door - GAP.beforeDoor + 0.01);
  });
  it('never has the same thing twice running, except cones, and letterboxes, which stand in twos', () => {
    for (const s of all) {
      const list = s.things.filter((t, i) => !(s.things[i - 1]?.id === 'washing'));
      for (let i = 1; i < list.length; i++) if (list[i]!.id !== 'cone' && !list[i]!.gives) expect(list[i]!.id, where(s)).not.toBe(list[i - 1]!.id);
    }
  });
  it('hangs a kerb under every washing line, and from the second night sometimes a hole', () => {
    const under = new Set<string>();
    for (const s of all) s.things.forEach((t, i) => {
      if (t.id !== 'washing') return;
      const q = s.things[i + 1]!, hole = q.id === 'undrawn';
      under.add(`${q.id} ${s.night > 1}`);
      expect(q.x).toBeCloseTo(t.x + (hole ? WASHING_HOLE.at : WASHING_KERB), 6); expect(q.x + q.w).toBeLessThan(t.x + t.w);
      if (hole) expect(q.w).toBe(1.2);
    });
    expect([...under].sort()).toEqual(['kerb false', 'kerb true', 'undrawn true']);
  });
  it('puts the bins to bed after the first night', () => {
    for (const s of all) for (const t of s.things) if (t.id === 'bin') expect([!!t.asleep, t.w]).toEqual(s.night > 1 ? [true, 1.1] : [false, 0.7]);
  });
  it('has both loaded pairs, each in its own place', () => {
    const close = (a: ObstacleId, b: ObstacleId): Stretch[] => all.filter(s => s.things.some((t, i) => t.id === a && s.things[i + 1]?.id === b && s.things[i + 1]!.x - t.x - t.w < 5));
    for (const [a, b, place] of [['lamp', 'barrier', 3], ['hammock', 'ducks', 5]] as const) {
      expect(close(a, b).length).toBeGreaterThan(10); expect(close(a, b).every(s => s.place === place)).toBe(true);
    }
  });
  it('nothing hangs lower than a man with bent knees', () => {
    for (const s of all) for (const t of s.things) if (hangs(t)) expect(t.lo).toBeGreaterThan(BODY.held);
  });
});

describe('the tricks of section 3', () => {
  const uses = (id: TrickId): { s: Stretch; from: number; to: number }[] => all.flatMap(s => s.zones.filter(z => z.ids.includes(id)).map(z => ({ s, from: z.from, to: z.to })));
  it.each(Object.entries(TRICK.first) as [TrickId, number][])('%s is first met at about %i m, and is used', (id, at) => {
    const from = uses(id).map(u => u.from);
    expect(from.length).toBeGreaterThan(20);
    expect(Math.min(...from)).toBeGreaterThanOrEqual(at - 0.01); expect(Math.min(...from)).toBeLessThan(at + 20);
  });
  it('comes alone on the first night, and later only in allowed pairs', () => {
    for (const s of all) for (const z of s.zones) {
      if (s.from < NIGHT) expect(z.ids).toHaveLength(1);
      else if (z.ids.length > 1) expect(TRICK.pairs).toContainEqual(z.ids);
    }
    expect(all.some(s => s.zones.some(z => z.ids.length === 2))).toBe(true);
  });
  it('starts on a clear stretch', () => {
    for (const s of all) for (const z of s.zones) for (const t of s.things) if (!runs(t.id)) expect(t.x + t.w <= z.from || t.x >= z.from, `${t.id} at ${t.x}, trick at ${z.from}`).toBe(true);
  });
  it('one eye shut: everything in it has a copy 1.6 m away, and is a thing that can be there twice', () => {
    for (const { s, from, to } of uses('oneEye')) for (const t of s.things) if (t.x >= from && t.x + t.w <= to && t.id !== 'jogger') {
      expect(Math.abs(t.ghost!)).toBe(GHOST.apart);
      expect(['kerb', 'bin', 'lamp', 'cone', 'barrier', 'crossout']).toContain(t.id);
    }
  });
  it('been here: three times the same, and in the third round one is another thing, still wet', () => {
    const repeats = all.filter(s => s.dejaVu);
    expect(repeats.length).toBeGreaterThan(50);
    for (const s of repeats) {
      const { x, period } = s.dejaVu!, first = s.things.findIndex(t => Math.abs(t.x - x) < 0.01), round = (n: number) => s.things.slice(first + 3 * n, first + 3 * n + 3);
      const plan = (n: number): string[] => round(n).map(t => `${t.id} ${(t.x - n * period).toFixed(3)}`);
      expect(plan(1)).toEqual(plan(0));
      expect(round(2).filter(t => t.wet)).toHaveLength(1);
      round(2).forEach((t, i) => { expect(t.id === round(0)[i]!.id).toBe(!t.wet); expect(t.x - 2 * period).toBeCloseTo(round(0)[i]!.x, 6); });
    }
  });
  it('catching has cones to catch', () => {
    for (const { s, from, to } of uses('catching')) if (!s.dejaVu && to - from > 20) expect(s.things.some(t => t.id === 'cone' && t.x >= from && t.x < to), where(s)).toBe(true);
  });
  it('only five things are ever written', () => {
    const words = all.flatMap(s => s.things.filter(t => t.word).map(t => t.id));
    expect(new Set(words)).toEqual(new Set(['bin', 'lamp', 'kerb', 'washing', 'hammock']));
  });
});

describe('pick-ups', () => {
  const treats = all.flatMap(s => s.treats.map(t => ({ ...t, s })));
  it('nothing stands within a metre of one', () => {
    for (const { x, s } of treats) for (const t of s.things) if (t.id !== 'jogger') expect(t.x > x + 1 || t.x + t.w < x - 1).toBe(true);
  });
  it('water is in most places from 60 m on, never twice in one', () => {
    const places = all.filter(s => s.from >= 60), wet = places.filter(s => s.treats.some(t => t.id === 'water'));
    expect(wet.length / places.length).toBeGreaterThan(0.85);
    for (const s of all) expect(s.treats.filter(t => t.id === 'water').length).toBeLessThan(2);
  });
  it('the bedsheet comes from 170 m on, 200 m apart or more, and not inside a trick', () => {
    for (const st of streets) {
      const boo = st.flatMap(s => s.treats.filter(t => t.id === 'boo').map(t => t.x));
      expect(boo.length).toBeGreaterThan(1); expect(boo[0]).toBeGreaterThan(170);
      for (let i = 1; i < boo.length; i++) expect(boo[i]! - boo[i - 1]!).toBeGreaterThan(200);
    }
    for (const { id, x, s } of treats) if (id === 'boo') expect(s.zones.filter(z => x > z.from && x < z.to && z.ids[0] !== 'catching')).toEqual([]);
  });
});

it('the first street ever is fixed as far as the second trick', () => {
  const plan = (seed: number): [ObstacleId, number][] => walk(seed, 100, true).flatMap(q => q.things.filter(t => t.x < 118).map((t): [ObstacleId, number] => [t.id, t.x]));
  expect(plan(1)).toEqual(plan(2));
  expect(plan(1).map(([id]) => id)).toEqual(['kerb', 'bin', 'lamp', 'bin', 'kerb', 'kerb', 'bikes', 'bin', 'lamp', 'bin', 'hammock']);
});
