import { describe, expect, it } from 'vitest';
import { airTime, hicHeight, ownEvery, walkSpeed } from '../src/core/physics';
import { BODY, CAMERA, HIC, PACE, STEP } from '../src/core/tuning';
import { streetWidth } from '../src/core/camera';
import { emptyStreet, hics, hold, pass, until } from './play';

describe('the table in section 2', () => {
  it.each([[0.05, 0.8, 0.52], [0.1, 0.8, 0.52], [0.3, 1.25, 0.65], [0.5, 1.7, 0.75], [0.7, 2.15, 0.85], [0.9, 2.6, 0.93], [1.3, 2.6, 0.93]])('a hold of %f s throws him %f m up for %f s', (seconds, high, long) => {
    expect(hicHeight(seconds)).toBeCloseTo(high, 5);
    expect(airTime(high)).toBeCloseTo(long, 2);
    const g = emptyStreet(); let top = 0;
    hold(g, seconds);
    const events = [], start = g.run.t;
    while (g.run.body.flying) { g.step(); events.push(...g.drainEvents()); top = Math.max(top, g.run.body.y); }
    expect(top).toBeCloseTo(high, 1);
    expect(g.run.t - start).toBeCloseTo(long, 1);
    expect(events.some(e => e.type === 'land')).toBe(true);
  });
  it('always sees 1.2 s of street or more', () => {
    for (let x = 0; x < 3000; x += 10) expect(streetWidth(x) * (1 - CAMERA.hik) / walkSpeed(x)).toBeGreaterThan(1.24);
  });
  it('covers the distances at the slowest and fastest speed', () => {
    const { slow, gain } = PACE;
    expect(walkSpeed(0)).toBe(slow); expect(walkSpeed(500)).toBeCloseTo(slow + gain * 0.76, 2); expect(walkSpeed(1e5)).toBeCloseTo(slow + gain);
    expect(airTime(0.8) * slow).toBeCloseTo(1.5, 1); expect(airTime(2.6) * (slow + gain)).toBeCloseTo(4.4, 1);
  });
});

describe('left alone', () => {
  it.each([0, 300, 700])('hics by himself on time, counted from the landing (%i m)', dist => {
    const g = emptyStreet(dist), landed = g.run.t;
    const events = until(g, () => g.run.body.flying);
    expect(hics(events)).toMatchObject([{ how: 'own', power: 0 }]);
    expect(g.run.t - landed).toBeCloseTo(ownEvery(g.run.body.x), 1);
  });
  it('his last four footsteps go up in pitch', () => {
    const g = emptyStreet(), pitches = until(g, () => g.run.body.flying).flatMap(e => (e.type === 'step' ? [e.pitch] : []));
    expect(pitches.slice(-4)).toEqual([0.25, 0.5, 0.75, 1]);
    expect(pitches.slice(0, -4).every(p => p === 0)).toBe(true);
  });
});

describe('holding', () => {
  it('answers at once and bends his knees within 0.08 s', () => {
    const g = emptyStreet();
    pass(g, 0.5); g.press();
    expect(g.view().hik.holding).toBe(true);
    expect(g.drainEvents()).toContainEqual({ type: 'holdStart' });
    pass(g, BODY.duckTime + STEP);
    expect(g.view().hik.hitH).toBeCloseTo(BODY.held, 5);
  });
  it('never changes how fast he walks', () => {
    const a = emptyStreet(), b = emptyStreet();
    hold(b, 0.6); pass(b, 1); pass(a, 1.6);
    expect(b.run.body.x).toBeCloseTo(a.run.body.x, 6);
  });
  it('keeps his own hic in, says when it is full, and slips out at 1.35 s', () => {
    const g = emptyStreet();
    pass(g, 2.4); g.press();
    const events = pass(g, HIC.limit + 0.05);
    expect(events.filter(e => e.type === 'full')).toHaveLength(1);
    expect(hics(events)).toMatchObject([{ how: 'slip' }]);
    expect(g.view().hik.spin).toBeGreaterThan(0);
  });
  it('a slip has two aftershocks, each a second after a landing', () => {
    const g = emptyStreet();
    g.press(); until(g, () => g.run.body.flying); g.release();
    const times: number[] = []; let landed = 0;
    for (let i = 0; i < 6 / STEP; i++) {
      g.step();
      for (const e of g.drainEvents()) {
        if (e.type === 'land') landed = g.run.t;
        if (e.type === 'hic') { if (e.how === 'after') times.push(g.run.t - landed); else expect([times.length, e.how]).toEqual([2, 'own']); }
      }
      if (times.length === 2 && g.run.t - landed > 2.7) break;
    }
    expect(times).toHaveLength(2);
    for (const t of times) expect(t).toBeCloseTo(HIC.afterEvery, 1);
  });
  it('holding again swallows an aftershock', () => {
    const g = emptyStreet();
    g.press(); until(g, () => g.run.body.flying); g.release(); until(g, () => !g.run.body.flying);
    const events = hold(g, 0.2);
    events.push(...pass(g, 4));
    expect(hics(events).filter(e => e.how === 'after')).toHaveLength(1);
  });
});

describe('in the air', () => {
  it('a touch already holds the next one, which grows as usual', () => {
    const g = emptyStreet();
    hold(g, 0.1); pass(g, 0.1); g.press(); pass(g, 0.5); g.release();
    expect(hics(g.drainEvents())).toMatchObject([{ how: 'let', power: expect.closeTo(0.5, 2) }]);
  });
  it('letting go waits for his feet', () => {
    const g = emptyStreet();
    hold(g, 0.9); g.drainEvents(); pass(g, 0.05);
    expect(hics(hold(g, 0.4))).toHaveLength(0);
    const events = until(g, () => g.run.body.sinceLand === 0 || g.run.body.sinceHic < STEP / 2, 2);
    expect(events.map(e => e.type).filter(t => t !== 'step')).toEqual(['land', 'hic']);
  });
  it('stops at full power, and has 0.45 s left when he lands', () => {
    const g = emptyStreet();
    hold(g, 0.9); g.drainEvents(); g.press();
    until(g, () => !g.run.body.flying);
    expect(g.run.body.hold).toBeCloseTo(HIC.full, 1);
    expect(hics(pass(g, 0.43))).toHaveLength(0);
    expect(hics(pass(g, 0.05))).toMatchObject([{ how: 'slip' }]);
  });
  it('after a slip the finger does nothing until it has been lifted', () => {
    const g = emptyStreet();
    g.press(); until(g, () => g.run.body.flying); pass(g, 0.3);
    expect(g.run.body.holding).toBe(false);
    g.release(); g.press(); expect(g.run.body.holding).toBe(true);
  });
});

it('no touch is ever ignored: every one is a hold, and every hold comes out exactly once', () => {
  const g = emptyStreet(200); let held = 0, out = 0, slipped = 0, seed = 7;
  const next = (): number => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  let swallowed = 0;
  for (let i = 0; i < 400; i++) {
    if (g.run.visit || g.run.body.x > 265) break;
    if (g.run.body.waiting) swallowed++;
    for (const e of hold(g, 0.02 + next() * 1.6)) { if (e.type === 'holdStart') held++; if (e.type === 'hic') { if (e.how === 'let') out++; if (e.how === 'slip') slipped++; } }
    for (const e of pass(g, next() * 0.5)) if (e.type === 'hic' && e.how === 'let') out++;
  }
  expect(held).toBeGreaterThan(8);
  expect(out + slipped + swallowed + (g.run.body.waiting ? 1 : 0)).toBe(held);
});
