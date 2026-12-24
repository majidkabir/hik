// Whole walks: the launch, falling and starting again, pick-ups, and two players who play for real.
import { describe, expect, it } from 'vitest';
import type { GameEvent } from '../src/contract';
import { CLUMSY } from '../src/core/bot';
import { createGame, type Game } from '../src/core/game';
import { createRandom } from '../src/core/random';
import { createProgress } from '../src/core/run';
import { ALIVE, FALL, FIRST, STEP } from '../src/core/tuning';
import { emptyStreet, hics, offer, pass, play, put, until } from './play';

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
  it('after two goes that were over at once, the first thing says sorry in the next one. Once, and only before the first door', () => {
    const g = createGame({ seed: 3, save: { ...createProgress(), firstDone: true, walks: 3 } }), bump = (): void => { put(g, 'bin', g.run.body.x + 2); until(g, () => !!g.run.fallen || g.run.live.some(q => q.shoved !== undefined), 5); };
    const again = (): void => { while (!g.over) g.step(); g.restart(); until(g, () => !g.run.body.flying); };
    g.press(); g.release(); until(g, () => !!g.run.visit?.landed); bump(); expect(g.run.fallen).toBeDefined(); again(); bump(); expect(g.run.fallen).toBeDefined();
    again(); bump(); expect(g.run.fallen).toBeUndefined(); expect(g.run.mercy).toBe(0); bump(); until(g, () => !!g.run.fallen, 10);
    again(); expect(g.run.mercy).toBe(1); until(g, () => { g.run.safe = 1; return !!g.run.visit; }, 40); expect(g.run.mercy).toBe(0);
  });
  describe('somebody new', () => {
    /** Somebody who thinks it is a jump button: a tap a little before everything. */
    const tap = (g: Game): void => {
      const { run } = g, next = run.live.find(q => q.x > run.body.x && !q.gift && !q.away);
      if (next && !run.body.flying && !run.fallen && next.x - run.body.x < 1) { g.press(); g.release(); }
    };
    /** Somebody who does what the thumb shows. */
    const follow = (g: Game): void => {
      const { thumb } = g.view();
      if (!g.run.fallen && !!thumb?.down !== g.run.body.holding) { if (thumb?.down) g.press(); else g.release(); }
    };
    it('who only taps is shown the thumb at everything and gets to the door; it does not count as learnt', () => {
      const g = createGame({ seed: 1, firstRun: true }); const shown = new Set<number>();
      until(g, () => { tap(g); const { thumb } = g.view(); if (thumb) shown.add(thumb.x); return g.run.body.x > 60 || !!g.run.fallen; }, 60);
      expect(g.run.fallen).toBeUndefined(); expect(shown.size).toBeGreaterThan(2); expect(g.progress.firstDone).toBe(false);
      until(g, () => { tap(g); return !!g.run.fallen; }, 60); expect(g.run.body.x).toBeGreaterThan(64); // there mistakes count again
    });
    it('who has once held it in has two free mistakes in every go', () => {
      const g = createGame({ seed: 1, firstRun: true }); g.press(); pass(g, 0.5); g.release();
      for (let go = 0; go < 3; go++) {
        let helped = 0, { mercy } = g.run; expect(mercy).toBe(2);
        until(g, () => { tap(g); if (g.run.mercy < mercy) { mercy = g.run.mercy; helped++; expect(g.view().thumb).toBeDefined(); } return !!g.run.fallen; });
        expect(helped, `go ${go}`).toBe(2); expect(g.progress.firstDone).toBe(false);
        pass(g, 0.6); g.press(); g.release();
      }
    });
    it('who copies the thumb a little late, and shakily, mostly gets to the door', () => {
      let far = 0;
      for (let who = 1; who <= 40; who++) {
        const r = createRandom(who), g = createGame({ seed: who, firstRun: true, save: { ...createProgress(), excuses: ['bin.1'] } });
        const late = (): number => 0.1 + 0.16 * (r() - 0.5); let due: { t: number; down: boolean } | undefined, shown = false;
        until(g, () => {
          const down = !!g.view().thumb?.down;
          if (down !== shown) { shown = down; due = { t: g.run.t + late(), down }; }
          if (due && g.run.t >= due.t) { if (due.down) g.press(); else g.release(); due = undefined; }
          return g.run.body.x > 60 || !!g.run.fallen;
        }, 60);
        if (!g.run.fallen) far++;
      }
      expect(far).toBeGreaterThan(26);
    });
    it('from the second go sees the thumb before the first bin, and gets to the door by doing what it shows', () => {
      const save = { ...createProgress(), excuses: ['bin.1'] }, g = createGame({ seed: 1, firstRun: true, save });
      let early = false;
      until(g, () => { follow(g); if (g.view().thumb && g.run.mercy === 2 && g.run.body.x < 15) early = true; return g.run.body.x > 60 || !!g.run.fallen; }, 60);
      expect(early).toBe(true); expect(g.run.fallen).toBeUndefined(); expect(g.run.mercy).toBeGreaterThan(0); // the second bin is his own to do
      expect(save.firstDone).toBe(true); // one touch somewhere on the way, and past the door
    });
    it('the thumb has the pavement for itself', () => {
      const g = createGame({ seed: 1, firstRun: true }); g.run.touched = true;
      until(g, () => { if (g.view().thumb) expect(g.view().texts.filter(t => t.style === 'place' || t.key === 'shoved')).toEqual([]); return g.run.body.x > 58; });
    });
    it('things that make room never walk through the gate', () => {
      const g = createGame({ seed: 1, firstRun: true });
      until(g, () => { for (const q of g.run.live) if (!q.away && q.x < 60) expect(q.x + q.w).toBeLessThan(50.1); return g.run.rounds > 0; }, 60);
      for (const q of g.run.live) expect(q.x).toBeLessThan(g.run.body.x);
    });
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
    expect(g.progress.best).toBe(Math.floor(g.run.body.x));
    expect(g.view().texts.at(-1)!.vars!.n).toBe(Math.ceil(280 - g.run.body.x));
  });
  it('waits half a second, remembers a touch that came sooner, and walks half a second later', () => {
    const g = emptyStreet(40); down(g);
    pass(g, 0.1); g.press(); g.release(); expect(g.run.fallen).toBeDefined();
    const events = pass(g, FALL.lock - 0.08); expect(g.run.fallen).toBeUndefined(); expect(events).toContainEqual({ type: 'restart' });
    expect(hics(pass(g, 0.7))).toHaveLength(0); expect(g.view().hik).toMatchObject({ mode: 'walk', holding: false });
  });
  it('the finger that starts again holds if it stays, and is only a tap if it does not', () => {
    const stay = emptyStreet(40); down(stay); pass(stay, 0.6); stay.press(); pass(stay, 0.8);
    expect(stay.run.body).toMatchObject({ holding: true, flying: false }); stay.release(); expect(stay.run.body.flying).toBe(true);
    const tap = emptyStreet(40); down(tap); pass(tap, 0.6); tap.press(); pass(tap, 0.2); tap.release();
    expect(hics(pass(tap, 0.7))).toHaveLength(0);
  });
  it('says how to go on after the first fall ever, and not again', () => {
    const g = createGame({ seed: 2, dist: 0 }), again = (): boolean => !!g.view().thumb;
    until(g, () => !!g.run.fallen); pass(g, 1); expect(again()).toBe(false); pass(g, 0.4); expect(again()).toBe(true);
    g.press(); g.release(); until(g, () => !!g.run.fallen); pass(g, 2); expect(again()).toBe(false);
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
    const g = emptyStreet(180); offer(g, 'boo', g.run.body.x + 0.4, 0.9);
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

