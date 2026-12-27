// Band B of the further things, from 1310 m: the squeaky shoe, the robot mower, the hungry letterbox, the wheelbarrow of leaves, the kite string and the neighbour with a cure.
// What all further things share (who meets what, and where; the proof of every street to 1500 m; the save) is in tests/further.test.ts, which goes through FRESH.
import { describe, expect, it } from 'vitest';
import type { GameEvent } from '../src/contract';
import { translate } from '../src/content/strings';
import { createProgress } from '../src/core/run';
import { BODY, FRESH, NEW, SQUEAK } from '../src/core/tuning';
import { emptyStreet, hold, pass, put, until } from './play';

const has = (events: GameEvent[], type: GameEvent['type']): boolean => events.some(e => e.type === type);

describe('the squeaky shoe', () => {
  /** A parcel `ahead` metres in front of his toes. His own hiccup is a long way off. */
  const scene = (ahead = 2, dist = 1320, save = createProgress()) => { const g = emptyStreet(dist, { save }), b = g.run.body, q = put(g, 'squeak', b.x + BODY.half + ahead); b.clock = -9; g.run.touched = true; return { g, q, b, save }; };
  it('stands from 1310 m, alone the first time, and 200 m sooner for a save that has met it', () => {
    expect(FRESH.squeak).toMatchObject({ from: 1310, first: 'squeak' }); expect(FRESH.squeak!.from - NEW.sooner).toBe(1110);
  });
  it('is a parcel that he walks into: it opens, and the shoe is on for 20 s', () => {
    const { g, q, b, save } = scene(2), events = until(g, () => !!g.run.squeak, 2);
    expect(events).toContainEqual({ type: 'squeak', on: true }); expect(b.x + BODY.half).toBeCloseTo(q.x, 1); expect(g.run.fallen).toBeUndefined();
    expect(g.view().hik.squeak).toBeCloseTo(SQUEAK.lasts, 1); pass(g, SQUEAK.opens + 0.02); expect(g.view().obstacles.find(o => o.id === 'squeak')!.unwrapped).toBe(1); pass(g, 0.4); expect(save.met).toContain('squeak');
    b.clock = -99; const later = pass(g, SQUEAK.lasts - SQUEAK.opens - 0.5); expect(g.run.squeak).toBeGreaterThan(0); expect(has(later, 'squeak')).toBe(false);
    expect(pass(g, 0.2)).toContainEqual({ type: 'squeak', on: false }); expect(g.view().hik.squeak).toBeUndefined();
  });
  it('is left shut by whoever hops it, and never ends a walk', () => {
    const { g, q, b } = scene(1.2); hold(g, 0.12); pass(g, 0.9);
    expect(b.x).toBeGreaterThan(q.x + q.w); expect(g.run.squeak).toBeFalsy(); expect(q.caught).toBeUndefined(); expect(g.run.fallen).toBeUndefined();
    const down = scene(2.55); hold(down.g, 0.1); pass(down.g, 0.7); expect(down.g.run.squeak).toBeGreaterThan(0); // comes down on it: that is walking into it
  });
  it('squeaks at every second step, and only while it is on', () => {
    const { g, b } = scene(1), steps = (e: GameEvent[]) => e.filter((x): x is Extract<GameEvent, { type: 'step' }> => x.type === 'step');
    expect(steps(pass(g, 0.1)).some(x => x.squeak)).toBe(false); until(g, () => !!g.run.squeak, 2);
    const walked = steps(pass(g, 3)), loud = walked.filter(x => x.squeak).length;
    expect(walked.length).toBeGreaterThan(8); expect(Math.abs(loud - walked.length / 2)).toBeLessThanOrEqual(1);
    b.clock = -99; pass(g, SQUEAK.lasts); expect(steps(pass(g, 2)).some(x => x.squeak)).toBe(false);
  });
  it('lets everything hear him coming: the cat is off and takes its bin with it, without a hiccup', () => {
    const { g, b } = scene(1), cat = put(g, 'cat', b.x + 14), bin = put(g, 'bin', b.x + 19.5); bin.cats = true;
    const events = until(g, () => !!bin.flat, 5);
    expect(has(events, 'hic')).toBe(false); expect(has(events, 'catOff')).toBe(true); expect(cat.off).toBeGreaterThan(0);
    until(g, () => b.x > bin.x + bin.w + 1, 4); expect(g.run.fallen).toBeUndefined();
    const quiet = emptyStreet(1320), c = put(quiet, 'cat', quiet.run.body.x + 6); quiet.run.body.clock = -9; pass(quiet, 0.8); expect(c.off).toBeUndefined(); // without the shoe it sleeps on
  });
  it('and the pigeons are up before he is there, so his hat stays; the bicycles go over by themselves', () => {
    const { g, b } = scene(1), birds = put(g, 'pigeons', b.x + 12), bikes = put(g, 'bikes', b.x + 20);
    const events = until(g, () => birds.off !== undefined, 4); expect(events).toContainEqual({ type: 'pigeons', hat: false }); expect(birds.x - b.x - BODY.half).toBeGreaterThan(4.5);
    until(g, () => b.x > bikes.x + bikes.w + 1, 6); expect(g.run.hat).toBeUndefined(); expect(g.run.fallen).toBeUndefined(); expect(has(events, 'hic')).toBe(false);
  });
  it('is not heard while he is in the air: it squeaks when he steps on it', () => {
    const { g, b } = scene(1); until(g, () => !!g.run.squeak, 2); const birds = put(g, 'pigeons', b.x + BODY.half + 6.5);
    b.clock = 2.5; until(g, () => b.flying, 1); expect(birds.x - b.x - BODY.half).toBeGreaterThan(5.2); // his own hiccup, further away than they hear one
    until(g, () => birds.x - b.x - BODY.half < 4.7, 1); expect(b.flying).toBe(true); expect(birds.off).toBeUndefined();
    until(g, () => !b.flying, 1); pass(g, 0.02); expect(birds.off).toBeGreaterThanOrEqual(0);
  });
  it('the pavement says what it is called the first time, the house what it thinks of it after that, and it is his excuse while it lasts', () => {
    const first = scene(1); until(first.g, () => first.b.x > first.q.x + first.q.w + 0.5, 3); expect(first.g.view().texts.map(t => t.key)).toContain('name.squeak');
    const { g, b } = scene(1, 1320, { ...createProgress(), met: ['squeak'] }); until(g, () => !!g.run.squeak, 2); expect(g.view().texts.map(t => t.key)).toContain('twice.squeak');
    g.run.street.at(b.x).zones.length = 0; put(g, 'crossout', b.x + 4); until(g, () => !!g.run.fallen, 3); expect(g.run.fallen!.by).toBe('crossout');
    expect(g.view().texts.map(t => t.key).filter(k => k.startsWith('fall.'))).toEqual([expect.stringMatching(/^fall\.squeak\.[123]$/)]);
    for (const lang of ['en', 'da', 'fa'] as const) for (const key of ['name.squeak', 'twice.squeak', 'fall.squeak.1', 'fall.squeak.2', 'fall.squeak.3'] as const) expect(translate(lang, key).length).toBeGreaterThan(3);
  });
});
