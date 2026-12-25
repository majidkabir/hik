// The metres walk along (docs/V12.md A): what they count, when they do what, and that the rules do not know about them.
import { describe, expect, it } from 'vitest';
import type { GameView } from '../src/contract';
import { crewAt, crewWidth, FIGURES, figuresOf, type Mood } from '../src/art/crew';
import { crewIsOut, crewPlan, crewSpot, metresOf, stamps } from '../src/art/crew-walk';
import { PAVEMENT } from '../src/art/sheet';
import { createBot, PERFECT } from '../src/core/bot';
import { createGame } from '../src/core/game';
import { createProgress } from '../src/core/run';
import { STEP } from '../src/core/tuning';
import { emptyStreet, hold, pass, put, until } from './play';

const MOODS: Mood[] = ['walk', 'stand', 'jump', 'look', 'scared', 'heap', 'proud', 'asleep', 'lift', 'point', 'dance'];
const said = (v: GameView): unknown => v.texts.find(t => t.key === 'score')?.vars?.n;

describe('what pulls the eye', () => {
  it('is only every tenth metre, and never while something is coming', () => {
    const view = (dist: number, x?: number): GameView => ({ dist, hik: { x: dist }, obstacles: x === undefined ? [] : [{ x: dist + x, w: 0.6 }] }) as unknown as GameView;
    expect(Array.from({ length: 40 }, (_, i) => stamps(view(i + 1.05))).filter(Boolean)).toHaveLength(4); expect(stamps(view(50.05, 3))).toBe(false); expect(stamps(view(50.05, 9))).toBe(true); expect(stamps(view(50.05, -2))).toBe(true);
  });
});

describe('the number', () => {
  it('is exactly the one that is written after a fall, however far he came', () => {
    for (const [dist, id] of [[3, 'bin'], [97, 'cone'], [240, 'bin'], [999, 'barrier'], [1204, 'bin']] as const) {
      const g = emptyStreet(dist); put(g, id, g.run.body.x + 3); until(g, () => !!g.run.fallen);
      pass(g, 0.05); expect(metresOf(g.view(0.5))).toBe(said(g.view())); expect(crewPlan(g.view(), false).n).toBe(said(g.view()));
    }
  });
  it('goes up by one, metre by metre, and never back', () => {
    const g = emptyStreet(94); let last = metresOf(g.view()); const seen: number[] = [last];
    pass(g, 5, () => { for (const part of [0, 0.5, 1]) { const n = metresOf(g.view(part)); expect(n - last === 0 || n - last === 1).toBe(true); if (n !== last) seen.push(last = n); } });
    expect(seen).toContain(100); expect(seen.length).toBeGreaterThan(12);
  });
  it('is there from the first metre on, and not at home', () => {
    const g = emptyStreet(0), v = g.view(); expect(crewIsOut({ ...v, dist: 0.99 })).toBe(false); expect(crewIsOut({ ...v, dist: 1 })).toBe(true); expect(crewIsOut({ ...v, dist: 1, home: { phase: 'in', t: 0, held: 1 } })).toBe(false);
  });
  it('is written with the figures of the language, the biggest at the left', () => {
    expect(figuresOf(1064, 'en').join('')).toBe('1064'); expect(figuresOf(1064, 'da').join('')).toBe('1064'); expect(figuresOf(1064, 'fa').join('')).toBe('۱۰۶۴'); expect(Object.keys(FIGURES)).toHaveLength(20);
  });
});

describe('who does what', () => {
  it('jumps when he hiccups, looks up at him, and walks on', () => {
    const g = emptyStreet(200); expect(crewPlan({ ...g.view(), dist: 210 }, false).mood).toBe('walk'); hold(g, 0.8);
    expect(crewPlan(g.view(), false).mood).toBe('jump'); pass(g, 0.55); expect(crewPlan(g.view(), false).mood).toBe('look'); until(g, () => !g.run.body.flying); pass(g, 0.3); expect(crewPlan(g.view(), false).mood).toBe('walk');
  });
  it('falls over when he does, in order, and then sleeps', () => {
    const g = emptyStreet(300); put(g, 'bin', g.run.body.x + 3); until(g, () => !!g.run.fallen); pass(g, 0.1); const early = crewPlan(g.view(), false); expect(early.mood).toBe('heap'); expect(early.hold).toBeLessThan(0.5); expect(crewPlan(g.view(), true).hold).toBe(1);
    pass(g, 1); expect(crewPlan(g.view(), false).hold).toBe(1); until(g, () => g.view().hik.mode === 'asleep'); expect(crewPlan(g.view(), false).mood).toBe('asleep');
  });
  it('is late at 100, does something at 200, and only once each', () => {
    const v = { ...emptyStreet(60).view(), best: undefined }; const at = (dist: number) => crewPlan({ ...v, dist }, false);
    expect(at(100.2).since[0]).toBeLessThan(0.2); expect(at(100.2).trick).toBeUndefined(); expect(at(200.2).trick).toBeDefined(); expect(at(210).trick).toBeUndefined(); expect(at(110.2).since[0]).toBeGreaterThan(1); expect(at(110.2).since[1]).toBeLessThan(0.2);
    expect(new Set([200, 300, 400, 500, 600, 700].map(d => at(d).trick!.id)).size).toBe(6);
  });
  it('dances once when the record is passed, at the metre from which on it is one', () => {
    const save = { ...createProgress(), best: 120 }, g = emptyStreet(110, { save }); const dances: number[] = []; let was = false;
    pass(g, 8, () => { const v = g.view(), now = crewPlan(v, false).mood === 'dance'; if (now && !was) dances.push(metresOf(v)); was = now; }); expect(dances).toEqual([121]);
    expect(crewPlan({ ...emptyStreet(120, { save: { ...createProgress(), best: 0 } }).view(), dist: 125 }, false).joy).toBeUndefined();
  });
  it('stands still in calm motion', () => {
    const g = emptyStreet(200); hold(g, 0.8); expect(crewPlan(g.view(), true).mood).toBe('stand'); expect(crewPlan(g.view(), true).trick).toBeUndefined();
  });
});

describe('where they are', () => {
  it.each([[390, 844, 34], [360, 640, 0], [320, 568, 0], [430, 932, 34], [768, 1024, 20]])('fits on %i x %i, under the street and above the home bar', (w, h, bottom) => {
    for (const lang of ['en', 'fa'] as const) for (const digits of [1, 2, 3, 4, 5]) {
      const ground = Math.round(h * PAVEMENT), s = crewSpot({ w, h, ground, bottom }, lang, digits); expect(s.y).toBeLessThan(h - bottom - 4); expect(s.right).toBeLessThan(w); expect(s.top).toBeGreaterThan(ground + (h - ground) * 0.4);
      if (digits <= 3 && w >= 360) expect(s.h).toBeGreaterThanOrEqual(60);
    }
  });
  it('tells where head and hands are: hands over the head to carry somebody, every figure in its order in every mood', () => {
    for (const lang of ['en', 'fa'] as const) for (const n of [1234567890, 397, 8]) for (const mood of MOODS) {
      const o = { n, lang, x: 500, y: 300, h: 80, mood, t: 0.4, seed: 3 }, all = crewAt(o); expect(all.map(q => q.figure)).toEqual(figuresOf(n, lang)); for (let i = 1; i < all.length; i++) expect(all[i]!.x).toBeGreaterThan(all[i - 1]!.x);
      for (const q of all) { expect([...q.head, ...q.handL, ...q.handR, ...q.foot].every(Number.isFinite)).toBe(true); expect(Math.abs(q.turn)).toBeLessThan(0.5); if (mood === 'lift') expect(q.handL[1]).toBeLessThan(300 - 0.8 * 80); }
    }
    expect(crewWidth(397, 'en', 80)).toBeGreaterThan(100);
  });
});

it('only looks: a walk is the same with somebody asking for them in every step', () => {
  const walk = (looks: boolean): string => { const g = createGame({ seed: 11 }), b = createBot(g, { ...PERFECT, brave: true }, 3); for (let i = 0; i < 40 / STEP; i++) { b.play(); g.step(); if (looks) { const v = g.view(0.5); if (crewIsOut(v)) crewPlan(v, false); } } return JSON.stringify([g.run.body.x, g.run.t, g.run.live.map(q => [q.id, q.x])]); };
  expect(walk(true)).toBe(walk(false));
});
