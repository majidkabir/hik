// The slow ones. `npm run test:long`
import { describe, expect, it } from 'vitest';
import { CLUMSY, PERFECT } from '../../src/core/bot';
import { createStreet, type Street } from '../../src/core/street';
import { airTime } from '../../src/core/physics';
import { BODY, PROOF, STEP } from '../../src/core/tuning';
import type { Stretch } from '../../src/core/stretch';
import type { Foothold } from '../../src/core/way';
import { emptyStreet, play } from '../play';
import { wake } from '../../src/core/live';

const OFF = PROOF.margin - STEP; // the real game goes in steps

const PATIENCE = 4, TOWARDS = 6; // seconds after the last landing; metres that the jogger comes towards him

/** The touches of the way that the generator says it has found, in seconds since the landing. */
function touches(way: Foothold): { press: number; release: number }[] {
  const list: { press: number; release: number }[] = [];
  for (let f: Foothold | undefined = way; f?.before; f = f.before) if (!f.own) list.unshift({ press: f.press, release: f.hop.t });
  return list;
}

/** Plays them on the real game, from the landing on. `off`: the last release is so many seconds early or late. */
function replay(street: Street, { start: from, things, treats }: Stretch, way: Foothold, off = 0): string | undefined {
  const g = emptyStreet(5), { run } = g, list = touches(way), last = list[list.length - 1];
  if (off && last) last.release += off;
  run.street = street; run.live = things.map(wake); run.touched = true;
  for (const t of [...things, ...treats]) run.seen.add(t.key); // he drinks nothing on the way
  Object.assign(run.body, { x: from, clock: 0, sinceLand: 0 });
  const start = run.t, goal = things.length ? Math.max(...things.map(t => t.x + t.w - (t.id === 'jogger' ? TOWARDS : 0))) + BODY.half : from;
  const end = off ? way.hop.t + airTime(way.hop.height) / 2 : way.land + PATIENCE;
  for (let down = false; run.t - start < end && !run.fallen; g.step()) {
    const t = run.t - start, next = list[0];
    if (next && !down && t >= next.press) { g.press(); down = true; }
    if (next && down && t >= next.release) { g.release(); down = false; list.shift(); }
    if (!off && !next && run.body.x > goal) return undefined; // past everything
  }
  if (run.fallen) return `${run.fallen.by} at ${run.body.x.toFixed(1)} m`;
  return off ? undefined : `stopped at ${run.body.x.toFixed(1)} m, before ${goal.toFixed(1)} m`;
}
const stretches = function* (street: Street): Generator<Stretch> {
  for (let x = 0; x < 1500; x = street.at(x).door) yield street.at(x);
};

describe('there is always a way through', () => {
  it('two hundred streets to 1500 m: the way that was found is walked on the real game, and he does not fall', () => {
    for (let seed = 1; seed <= 200; seed++) {
      const street = createStreet(seed);
      for (const s of stretches(street)) { const fell = replay(street, s, s.ways[0]!); if (fell) expect.fail(`seed ${seed}, ${s.from} m: ${fell}`); }
    }
  });
  it('and every single release may be 0.04 s early or late', () => {
    for (let seed = 1; seed <= 8; seed++) {
      const street = createStreet(seed);
      for (const s of stretches(street)) for (let f: Foothold | undefined = s.ways[0]; f?.before; f = f.before) {
        if (!f.own) for (const off of [-OFF, OFF]) { const fell = replay(street, s, f, off); if (fell) expect.fail(`seed ${seed}, ${s.from} m, release at ${f.hop.t.toFixed(2)} s: ${fell}`); }
      }
    }
  });
});

it('a perfect player is never stopped by the street', () => {
  for (let seed = 1; seed <= 60; seed++) { const g = play(seed, PERFECT, 1500); expect(g.run.fallen?.by, `seed ${seed} at ${g.run.body.x.toFixed(0)} m`).toBeUndefined(); }
});
it('a clumsy player: a quarter gets 60 m or less at worst, half get 100 to 200, a quarter get far', () => {
  const far = Array.from({ length: 200 }, (_, i) => play(i + 1, CLUMSY, 1500).run.body.x).sort((a, b) => a - b);
  expect(far[50]).toBeGreaterThan(60); expect(far[100]).toBeGreaterThan(100); expect(far[100]).toBeLessThan(200); expect(far[150]).toBeGreaterThan(200);
});
