// The watch lets another thread make the next street (street.ts, Planner). It has to be the same street: the scoreboard walks it once more on its own.
import { afterEach, describe, expect, it } from 'vitest';
import { TONIGHT } from '../src/content/tonight';
import { carryOut, createStreet, type Plan, planner, type Planned, type StreetOptions } from '../src/core/street';

const walk = (seed: number, o: StreetOptions, to: number): unknown[] => { const s = createStreet(seed, o), out: unknown[] = []; let last: unknown; for (let x = o.begins ?? 0; x < to; x += 0.5) { s.prepare(x); const at = s.at(x); if (at !== last) out.push(last = at); } return out; };
const letter = <T>(v: T): T => JSON.parse(JSON.stringify(v, (_, n: unknown) => (typeof n === 'number' && !Number.isFinite(n) ? { endless: String(n) } : n)), (_, n: { endless?: string } | null) => (typeof n === 'object' && n?.endless !== undefined ? Number(n.endless) : n)) as T;
/** Answers after so many questions; never: is asked and never says anything. */
const other = (late: number, never = false): void => { let waits = 0; const done: Planned[] = []; planner.at = { ask: (p: Plan) => { waits = late; if (!never) done.push(letter(carryOut(letter(p)))); }, take: (id, wait) => (never || (!wait && waits-- > 0) ? undefined : done.splice(done.findIndex(d => d.id === id), 1)[0]) }; };
afterEach(() => { delete planner.at; });

describe('the street that somebody else makes', () => {
  const kinds: [string, StreetOptions][] = [['the first evening', { firstRun: true }], ['somebody who knows the way', { later: true, rows: true, known: ['bin', 'lamp'] }], ['far out', { later: true, begins: 3000 }], ...TONIGHT.slice(0, 12).map((t): [string, StreetOptions] => [`tonight: ${t.id}`, { later: true, evening: t }])];
  for (const [name, o] of kinds) it(`is the same one: ${name}`, () => {
    const from = o.begins ?? 0; for (const seed of [3, 77]) { delete planner.at; const own = letter(walk(seed, o, from + 600)); for (const late of [0, 40, 1e9]) { other(late); expect(letter(walk(seed, o, from + 600))).toEqual(own); } }
  });
  it('is made here after all when nobody answers', () => { const own = letter(walk(5, { later: true }, 500)); other(0, true); expect(letter(walk(5, { later: true }, 500))).toEqual(own); });
});
