// Whole walks: the launch, falling and starting again, pick-ups, and two players who play for real.
import { describe, expect, it } from 'vitest';
import type { GameEvent } from '../src/contract';
import { CLUMSY, createBot, PERFECT, type Player } from '../src/core/bot';
import { createGame, type Game } from '../src/core/game';
import { createProgress } from '../src/core/run';
import { ALIVE, FALL, FIRST, STEP } from '../src/core/tuning';
import { emptyStreet, hics, pass, put, until } from './play';

function play(seed: number, who: Player, far: number): Game {
  const g = createGame({ seed }), bot = createBot(g, who, seed * 7);
  g.run.touched = true;
  while (!g.run.fallen && g.run.body.x < far) { bot.play(); g.step(); g.drainEvents(); }
  return g;
}

describe('opening the app', () => {
  it('starts at the gate, misses the door by itself at 2.2 s and lands at 0 m at 3.4 s', () => {
    const g = createGame({ seed: 1, firstRun: true });
    expect(g.view()).toMatchObject({ dist: 0, hik: { mode: 'visit', x: FIRST.start }, house: { phase: 'approach', gag: 'overRoof' } });
    expect(g.view().texts.some(t => t.key === 'title')).toBe(true);
    until(g, () => g.run.visit?.since !== undefined); expect(g.run.t).toBeCloseTo(2.2, 1);
    until(g, () => !!g.run.visit?.landed); expect(g.run.t).toBeCloseTo(3.4, 1); expect(g.run.body.x).toBe(0);
    until(g, () => g.run.body.flying); expect(g.run.body.x).toBeCloseTo(7.8, 1);
  });
  it('untouched, nothing goes wrong all evening and nothing is recorded', () => {
    const save = createProgress(), g = createGame({ seed: 1, save }), events = pass(g, 180);
    expect(g.run.fallen).toBeUndefined(); expect(g.run.body.x).toBeLessThan(60);
    expect(save).toMatchObject({ best: 0, missed: 1, excuses: [], notes: ['overRoof'] }); expect(save.closest).toBeUndefined();
    expect(events.filter(e => e.type === 'hic' && e.how === 'house').length).toBeGreaterThan(5);
  });
  it('in the first run two mistakes are free after the first touch, with a thumb that shows how', () => {
    const g = createGame({ seed: 1, firstRun: true });
    pass(g, 5); g.press(); g.release(); let sorry = 0;
    let last: unknown;
    until(g, () => { const said = g.run.texts.find(t => t.key === 'shoved'); if (said && said !== last) { last = said; sorry++; const { thumb } = g.view(); expect(thumb!.xEnd).toBeGreaterThan(thumb!.x); expect(thumb!.x).toBeGreaterThan(g.run.body.x - 0.5); } return !!g.run.fallen; });
    expect(sorry).toBe(2); expect(g.progress.firstDone).toBe(true);
  });
  it('doing what the thumb shows gets him past', () => {
    const g = createGame({ seed: 1, firstRun: true }), gone: string[] = [];
    until(g, () => {
      const thumb = g.view().thumb, held = g.run.body.holding;
      if (thumb && thumb.down !== held) { if (held) g.release(); else g.press(); if (held) gone.push('hop'); }
      return g.run.body.x > 45 || !!g.run.fallen;
    });
    expect(g.run.fallen).toBeUndefined(); expect(gone.length).toBeGreaterThan(0);
  });
  it('the gift kerb never ends a run', () => {
    const g = createGame({ seed: 4, dist: 0 });
    until(g, () => g.run.body.x > 7); g.press(); g.release(); // the wrong moment: he lands before the kerb
    g.run.sandwich = true;
    const events = until(g, () => g.run.body.x > 10.5), before = g.run.t;
    expect(events.filter(e => e.type === 'stumble')).toHaveLength(1);
    expect(g.run.fallen).toBeUndefined(); expect(g.run.sandwich).toBe(true); expect(before).toBeCloseTo(0.5 + 10.5 / 3.03, 0);
  });
});

describe('falling', () => {
  const down = (g: Game): GameEvent[] => { put(g, 'bin', g.run.body.x + 1.5); return until(g, () => !!g.run.fallen); };
  it('tells what, how far and how near home was, and keeps the record', () => {
    const g = emptyStreet(230); down(g);
    expect(g.view().texts.slice(-4).map(t => t.key)).toEqual(['sorry', expect.stringMatching(/^fall\.bin\.[12]$/), 'score', 'homeWas']);
    expect(g.progress.best).toBe(Math.floor(g.run.body.x)); expect(g.view().hitStop).toBeGreaterThanOrEqual(0);
    expect(g.view().texts.at(-1)!.vars!.n).toBe(Math.ceil(280 - g.run.body.x));
  });
  it('locks touches for 0.35 s, then any touch starts again, walking half a second later', () => {
    const g = emptyStreet(40); down(g);
    pass(g, FALL.lock - 0.02); g.press(); expect(g.run.fallen).toBeDefined(); g.release();
    pass(g, 0.03); g.press();
    expect(g.run.fallen).toBeUndefined(); expect(g.drainEvents()).toContainEqual({ type: 'restart' });
    pass(g, 0.51); expect(g.view().hik).toMatchObject({ mode: 'walk', holding: false });
  });
  it('gives an excuse that has not been seen first', () => {
    const save = createProgress(), said = new Set<string>();
    for (let i = 0; i < 2; i++) { const g = emptyStreet(230 + i, { save }); down(g); said.add(g.view().texts.at(-3)!.key + g.view().texts.find(t => t.key.startsWith('fall.'))!.key); }
    expect(said.size).toBe(2); expect(save.excuses).toHaveLength(2);
  });
  it('falls asleep after 4 s, and the house comes to stand with him', () => {
    const g = emptyStreet(40); down(g); pass(g, FALL.lock + FALL.sleep + 3);
    expect(g.view()).toMatchObject({ hik: { mode: 'asleep' }, house: { phase: 'waiting' } });
  });
});

describe('pick-ups', () => {
  it('a sandwich takes one fall and then he is safe for a second', () => {
    const g = emptyStreet(230); g.run.sandwich = true; put(g, 'bin', g.run.body.x + 1.5);
    const events = pass(g, 1); expect(events).toContainEqual({ type: 'sandwichUsed' });
    expect(g.run.fallen).toBeUndefined(); expect(g.run.sandwich).toBe(false);
    const h = emptyStreet(230); h.run.sandwich = true; put(h, 'undrawn', h.run.body.x + 1); pass(h, 1);
    expect(h.run.fallen).toBeUndefined(); expect(h.view().obstacles[0]!.plank).toBe(true);
  });
  it('the bedsheet cures him: no hiccups, no control, no danger, then one hic', () => {
    const g = emptyStreet(180); g.run.snacks.push({ key: 1, id: 'boo', x: g.run.body.x + 0.4, y: 0.9, t: 0, taken: 0 });
    for (let i = 1; i < 7; i++) put(g, 'bin', g.run.body.x + i * 3);
    const cured = pass(g, 3.9); expect(hics(cured)).toHaveLength(0);
    g.press(); expect(g.run.body.holding).toBe(false); expect(g.view().boo).toBe(1);
    const after = pass(g, 0.2); expect(after.map(e => e.type)).toContain('cureEnd'); expect(hics(after)).toHaveLength(1);
    expect(g.run.body.holding).toBe(true); g.release(); // the finger was still down
    pass(g, 1); expect(g.run.fallen).toBeUndefined();
  });
});

it('the same seed and the same touches give the same walk', () => {
  const walk = (): string => { const g = play(11, CLUMSY, 400); return JSON.stringify([g.run.body, g.run.t, g.view(1).texts]); };
  expect(walk()).toBe(walk());
});
it('looks the same however often it is looked at', () => {
  const a = createGame({ seed: 3 }), b = createGame({ seed: 3 });
  for (let i = 0; i < 1200; i++) { a.step(); b.step(); if (i % 7 === 0) b.view(0.5); }
  expect(a.run.body).toEqual(b.run.body); expect(a.run.live.length).toBeLessThan(ALIVE.ahead);
  expect(b.view(0).hik.x).toBeCloseTo(b.view(1).hik.x - b.run.street.speed(b.run.body.x) * STEP, 2);
});

it('a perfect player is never stopped by the street', () => {
  for (let seed = 1; seed <= 25; seed++) { const g = play(seed, PERFECT, 1500); expect(g.run.fallen?.by, `seed ${seed} at ${g.run.body.x.toFixed(0)} m`).toBeUndefined(); }
});
it('a clumsy player gets 60 to 200 m, most of the time', () => {
  const far = Array.from({ length: 100 }, (_, i) => play(i + 1, CLUMSY, 1500).run.body.x).sort((a, b) => a - b);
  expect(far[50]).toBeGreaterThan(60); expect(far[50]).toBeLessThan(200);
});
