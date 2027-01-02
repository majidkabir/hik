// x and o may never lie.
import { describe, expect, it } from 'vitest';
import type { Mark } from '../src/contract';
import { createGame, type Game } from '../src/core/game';
import { createBot, PERFECT } from '../src/core/bot';
import { believe, marksOf } from '../src/core/marks';
import { HIC, STEP } from '../src/core/tuning';
import { emptyStreet, hold, offer, pass, put, until } from './play';

const mark = (g: Game, kind: Mark['kind']): number | undefined => g.view().marks.find(m => m.kind === kind && !m.edge)?.x;
const nextHicAt = (g: Game): number => { g.step(); until(g, () => g.run.body.sinceHic === 0); return g.run.body.x; };
const landsAt = (g: Game): number => { g.step(); until(g, () => g.run.body.sinceLand === 0); return g.run.body.x; };

/** Level street, a slope up and a slope down. */
const places: [string, () => Game][] = [
  ['level, slow', () => emptyStreet(5)],
  ['level, fast', () => emptyStreet(900)],
  ['on the slopes', () => { const g = emptyStreet(396, { trick: 'lean' }); pass(g, 0.6); return g; }],
  ['further along the slopes', () => { const g = emptyStreet(396, { trick: 'lean' }); pass(g, 1.9); hold(g, 0.1); until(g, () => !g.run.body.flying); return g; }],
];

describe.each(places)('%s', (_, make) => {
  it('x is where his own hic comes, from 1.2 s before', () => {
    const g = make(); let seen = 0, x: number | undefined;
    while (!g.run.body.flying) { if (x === undefined) x = mark(g, 'x'); if (x !== undefined) { seen++; if (!g.run.body.flying) expect(mark(g, 'x') ?? x).toBeCloseTo(x, 6); } g.step(); }
    expect(x).toBeCloseTo(g.run.body.x, 6);
    expect(seen * STEP).toBeCloseTo(HIC.markFrom, 1);
  });
  it('while he holds, x is where it slips out', () => {
    const g = make(); g.press(); pass(g, 0.3);
    const x = mark(g, 'x')!;
    expect(nextHicAt(g)).toBeCloseTo(x, 6);
  });
  it.each([0.05, 0.4, 0.8, 1.2])('while he holds, o is where he lands if he lets go after %f s', seconds => {
    const g = make(); g.press(); pass(g, seconds);
    const o = mark(g, 'o')!; g.release();
    expect(landsAt(g)).toBeCloseTo(o, 6);
  });
  it('a hic that waits in the air has its x on the landing spot', () => {
    const g = make(); hold(g, 0.9); pass(g, 0.1); hold(g, 0.3);
    const x = mark(g, 'x')!;
    expect(landsAt(g)).toBeCloseTo(x, 6);
    expect(g.run.body.sinceHic).toBe(0);
  });
  it('held in the air, o is the landing after this one', () => {
    const g = make(); hold(g, 0.9); pass(g, 0.1); g.press(); pass(g, 0.4);
    const o = mark(g, 'o')!; g.release();
    landsAt(g); expect(landsAt(g)).toBeCloseTo(o, 6);
  });
  it('an aftershock has an x too', () => {
    const g = make(); g.press(); nextHicAt(g); g.release(); landsAt(g); pass(g, 0.2);
    const x = mark(g, 'x')!;
    expect(nextHicAt(g)).toBeCloseTo(x, 6);
  });
});

it('an x beyond the right edge waits at the edge', () => {
  const g = emptyStreet(900); g.press(); pass(g, 0.02);
  const { marks, camX, streetW } = g.view(), x = marks.find(m => m.kind === 'x')!;
  expect(x.edge).toBe(true); expect(x.x).toBeLessThan(camX + streetW);
});
it.each([['lamp', 0.7], ['hammock', 0.5], ['washing', 0.9]] as const)('under a %s the o is broken open, exactly when letting go would hit it', (id, ahead) => {
  const g = emptyStreet(100); g.press(); pass(g, 0.3);
  put(g, id, g.run.body.x + ahead);
  let bumps = 0, fine = 0;
  for (let i = 0; i < 100 && g.run.body.holding; i++) {
    const { bump } = g.view().marks.find(m => m.kind === 'o')!, copy = structuredClone({ body: g.run.body, live: g.run.live });
    // let go here, on a copy of him, and see
    const t = emptyStreet(100); Object.assign(t.run, copy); t.run.touched = true; t.release(); pass(t, 1);
    expect(!!t.run.fallen, `after ${g.run.body.hold.toFixed(2)} s`).toBe(!!bump);
    if (bump) bumps++; else fine++;
    pass(g, 0.02);
  }
  expect(bumps).toBeGreaterThan(3); if (id !== 'washing') expect(fine).toBeGreaterThan(3);
});
it('an o over something that stands says nothing: he has to see that himself', () => {
  const g = emptyStreet(100); put(g, 'bin', g.run.body.x + 3.2); g.press(); pass(g, 0.2);
  expect(g.view().marks.find(m => m.kind === 'o')!.bump).toBeUndefined();
});
it('o slides forward as he holds', () => {
  const g = emptyStreet(); g.press(); let last = -1;
  pass(g, 1.3, () => { const o = mark(g, 'o')!; expect(o).toBeGreaterThan(last); last = o; });
});
it('with water the x is sleepy and he can hold for two seconds', () => {
  const g = emptyStreet(100);
  offer(g, 'water', g.run.body.x + 0.3, 0.5);
  pass(g, 0.2); g.press(); pass(g, 1.6);
  expect(g.run.body.holding).toBe(true);
  expect(g.view().marks.find(m => m.kind === 'x')?.sleepy).toBe(true);
  const x = mark(g, 'x')!;
  expect(nextHicAt(g)).toBeCloseTo(x, 6);
});
it('water keeps his own hiccups away for eight seconds', () => {
  const g = emptyStreet(180);
  offer(g, 'water', g.run.body.x + 0.3, 0.5);
  const events = pass(g, 8);
  expect(events.filter(e => e.type === 'hic')).toHaveLength(0);
  expect(pass(g, 3).filter(e => e.type === 'hic').length).toBeGreaterThan(0);
});
it.each([0.1, 0.4, 0.8])('on his way over the house, held from %f s on, x and o already know where he lands', from => {
  const g = emptyStreet(162), at = (kind: Mark['kind']): number => marksOf(g.run).find(m => m.kind === kind)!.x; // also where the screen ends before it
  until(g, () => (g.run.visit?.since ?? 0) > from); g.press(); g.step();
  const x = at('x'); let off = 0;
  pass(g, 0.35, () => { off = Math.max(off, Math.abs(at('x') - x)); });
  expect(off).toBeLessThan(0.05); expect(x).toBeGreaterThan(g.run.visit!.door);
  const o = at('o'); g.release(); if (!g.run.visit!.landed) landsAt(g);
  expect(landsAt(g)).toBeCloseTo(o, 1);
});
it.each([20, 620, 2500])('a watch asks four times a second where he will hic, and is told the same, from %i m on', dist => {
  const g: Game = createGame({ seed: 5, dist }), bot = createBot(g, PERFECT, 5); let apart = 0, late = 0, longest = 0;
  for (let i = 0; i < 30 * 20; i++) {
    for (let k = 0; k < 4; k++) { bot.play(); g.step(); }
    believe.for = 0; const now = marksOf(g.run); believe.for = 0.25; const told = marksOf(g.run); believe.for = 0;
    late = now.length === told.length ? 0 : late + 1; longest = Math.max(longest, late); if (!late) now.forEach((m, n) => { apart = Math.max(apart, Math.abs(m.x - told[n]!.x)); });
  }
  expect(apart).toBeLessThan(0.05); expect(longest).toBeLessThanOrEqual(8); // pictures, 30 a second
});
