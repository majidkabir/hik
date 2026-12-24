import { describe, expect, it } from 'vitest';
import type { GameEvent } from '../src/contract';
import { createProgress } from '../src/core/run';
import { createGame, type Game } from '../src/core/game';
import { streetWidth } from '../src/core/camera';
import { CAMERA, FIRST, GAG_ORDER, HOUSE, STEP, TEXT } from '../src/core/tuning';
import { keyMetres } from '../src/core/visit';
import { clear, emptyStreet, pass, put, until } from './play';

/** Walks up to a door. */
function atGate(dist = 40, save = createProgress()): Game {
  const g = emptyStreet(dist, { save });
  until(g, () => !!g.run.visit);
  until(g, () => !g.run.body.flying);
  return g;
}
const key = (g: Game): number => keyMetres(g.run.visit!, g.run.body.x);
const measured = (events: GameEvent[]): number | undefined => events.flatMap(e => (e.type === 'measure' ? [e.cm] : []))[0];

/** Touches so many seconds before the key is a metre away, and holds that long. */
function dare(before: number, held: number, dist = 40): { cm?: number; g: Game } {
  const g = atGate(dist), v = g.run.street.speed(g.run.body.x);
  until(g, () => (key(g) - HOUSE.due) / v <= before + STEP / 2);
  g.press();
  const events = pass(g, held);
  g.release();
  return { cm: measured([...events, ...g.drainEvents()]), g };
}

describe('at the door', () => {
  it('his own hic is due when the key is a metre away', () => {
    const g = atGate(), events = until(g, () => g.run.visit?.since !== undefined);
    expect(measured(events)).toBe(100);
  });
  it('the x lies on the doormat and stays there', () => {
    const g = atGate(); until(g, () => !g.view().marks[0]!.edge);
    const { x } = g.view().marks[0]!;
    expect(x).toBeCloseTo(60 - 1.45, 5);
    g.press(); pass(g, 0.3, () => expect(g.view().marks[0]!.x).toBe(x));
  });
  it('touched exactly on time and let go just before it slips: 3 cm, and never less', () => {
    expect(dare(STEP, 1.341).cm).toBe(HOUSE.bestCm);
    for (let held = 1.2; held < 1.35; held += STEP) for (const before of [0, STEP, 2 * STEP]) expect(dare(before, held).cm ?? 3).toBeGreaterThanOrEqual(3);
  });
  it('creeps 72 cm a second', () => { expect(dare(STEP, 0.5 + STEP).cm).toBeCloseTo(64, -0.5); });
  it('letting go early counts in metres', () => {
    const { cm, g } = dare(0.8, 0.2);
    expect(cm).toBeGreaterThan(200);
    until(g, () => !g.run.body.flying);
    expect(g.view().texts.some(t => t.key === 'fromDoorM' && t.vars!.n === Math.round(cm! / 100))).toBe(true);
  });
  it('slipping out is no measurement, and water does not help', () => {
    const g = atGate(); g.run.body.water = 8; g.press();
    const events = pass(g, 1.4);
    expect(g.run.visit!.since).toBeGreaterThanOrEqual(0); expect(measured(events)).toBeUndefined();
    until(g, () => !g.run.body.flying); expect(g.view().texts.some(t => t.key === 'slipped')).toBe(true);
  });
  it('30 cm or closer brings a sandwich, 31 does not', () => {
    const near = dare(STEP, 1.1), far = dare(STEP, 0.9);
    expect(near.cm).toBeLessThanOrEqual(30); expect(far.cm).toBeGreaterThan(30);
    pass(near.g, HOUSE.flight); pass(far.g, HOUSE.flight);
    expect([near.g.run.sandwich, far.g.run.sandwich]).toEqual([true, false]);
  });
  it.each([0.05, 0.6, 1.2])('lands 4.5 m past the door after 1.2 s, from wherever he was (%f)', held => {
    const { g } = dare(0.5, held), t = g.run.t;
    until(g, () => !g.run.body.flying);
    expect(g.run.body.x).toBeCloseTo(64.5, 5); expect(g.run.t - t).toBeCloseTo(HOUSE.flight, 1);
  });
  it('a touch on the way over already holds the next one', () => {
    const { g } = dare(0.2, 0.5); pass(g, 0.8); g.press(); until(g, () => !g.run.body.flying); pass(g, 0.2);
    expect(g.run.body.holding).toBe(true);
  });
});

it('all twelve ways come in order, then again without repeats', () => {
  const save = createProgress(), seen: string[] = [];
  for (let i = 0; i < 40; i++) {
    const g = atGate(40, save); seen.push(g.run.visit!.gag);
    until(g, () => g.run.visit?.since !== undefined);
  }
  expect(seen.slice(0, 12)).toEqual(GAG_ORDER);
  for (let i = 1; i < seen.length; i++) expect(seen[i]).not.toBe(seen[i - 1]);
  expect(save.missed).toBe(40); expect(save.notes).toHaveLength(12);
});

it('the house answers on the screen for 2.6 s from the landing, and is quiet at once if he falls', () => {
  const answer = (g: Game) => g.view().texts.find(t => t.key.startsWith('miss.'));
  const { g } = dare(0.2, 0.5); expect(answer(g)).toBeUndefined();
  until(g, () => !g.run.body.flying); const at = (): number => answer(g)!.x - g.view().camX, x = at();
  pass(g, 1.5); expect(at()).toBeCloseTo(x, 5); expect(answer(g)!.still).toBeCloseTo(1.5 / 2.6, 1);
  pass(g, 1.2); expect(answer(g)).toBeUndefined();
  const h = dare(0.2, 0.5).g; until(h, () => !h.run.body.flying); put(h, 'bin', h.run.body.x + 1); until(h, () => !!h.run.fallen); expect(answer(h)).toBeUndefined();
});
it('the measurement stays whole on the screen for 1.6 s after he has landed', () => {
  const { g } = dare(0.2, 0.5), text = () => g.view().texts.find(t => t.style === 'measure')!;
  until(g, () => !g.run.body.flying); pass(g, 1.5, () => { expect(text().x - g.view().camX).toBeCloseTo(TEXT.margin, 1); });
});

it('the first name on the pavement is whole until he lands', () => {
  const g = createGame({ seed: 1 });
  until(g, () => { const v = g.view(), title = v.texts.find(t => t.style === 'title'); if (!g.run.visit!.landed) expect(title!.x).toBeCloseTo(v.camX + TEXT.margin, 5); return !!g.run.visit!.landed; });
  expect(g.view().texts.some(t => t.style === 'title')).toBe(false);
});

describe('the camera at a door', () => {
  const LIMIT = 0.55, FAST = 0.65; // of the screen, and of the screen in a second
  /** Where he is on the screen at every step, from the gate until everything is as before. `after`: what he does behind the door. */
  function follow(g: Game, after: (t: number) => void = () => {}): void {
    let last: number | undefined, wide = g.view().streetW, landed = 0;
    until(g, () => {
      const { hik, camX, streetW } = g.view(), at = (hik.x - camX) / streetW, t = landed ? g.run.t - landed : 0;
      expect(at).toBeLessThanOrEqual(LIMIT);
      if (last !== undefined) expect(Math.abs(at - last) / STEP).toBeLessThan(FAST);
      expect(Math.abs(streetW - wide) / STEP).toBeLessThan(2); // metres of street in a second
      if (!landed && g.run.visit?.landed) landed = g.run.t;
      if (landed) after(t);
      if (t > CAMERA.home + 0.05) expect(at).toBeCloseTo(CAMERA.hik, 3);
      if (landed) expect(camX + streetW - hik.x).toBeGreaterThan(Math.min(4, (1 - CAMERA.hik) * streetWidth(hik.x) - 0.01)); // sees as much ahead as anywhere, or 4 m
      last = at; wide = streetW;
      return t > 4 || !!g.run.fallen;
    });
  }
  it.each([20, 160, 480, 990])('he stays left of the middle and moves softly (from %i m)', dist => { follow(atGate(dist)); });
  it('also when he lets go early, or hops at once behind the door', () => {
    for (const before of [0.1, 0.8, 1.4]) { const { g } = dare(before, 0.1); follow(g, t => { if (Math.abs(t - 0.2) < STEP) { g.press(); g.release(); } if (Math.abs(t - 0.8) < STEP) { g.press(); g.release(); } }); }
  });
  it.each([7, 5, 3])('the street does not widen with a jerk when it comes out %i m from the door', early => {
    const g = atGate(100); until(g, () => g.run.visit!.door - g.run.body.x < early); g.press(); g.step(); g.release();
    let wide = g.view().streetW; expect(g.run.visit!.since).toBeDefined();
    until(g, () => { const { streetW } = g.view(); expect(Math.abs(streetW - wide) / STEP).toBeLessThan(3.6); wide = streetW; return !!g.run.visit?.landed; });
    expect(wide).toBeCloseTo(CAMERA.wide, 1);
  });
  it('at the very first door, too, and she is seen whole', () => {
    const g = createGame({ seed: 1 }), { camX, streetW } = g.view();
    expect(camX).toBeLessThan(FIRST.start); expect(camX + streetW).toBeGreaterThan(FIRST.door + HOUSE.width);
    follow(g);
  });
});

it('just missing his best is said, and only then', () => {
  const said = (best: number): string[] => { const save = { ...createProgress(), closest: best }, g = atGate(40, save); g.run.touched = true; until(g, () => g.run.visit?.since !== undefined); until(g, () => !g.run.body.flying); return g.view().texts.filter(t => t.style === 'measure').map(t => t.key); };
  expect(said(95)).toEqual(['fromDoor', 'closest']); expect(said(40)).toEqual(['fromDoor']); expect(said(120)).toEqual(['fromDoor', 'newClosest']);
});

it('she passes behind the roofs before every visit', () => {
  const g = emptyStreet(40); clear(g); const at: number[] = [];
  until(g, () => { const h = g.view().house; if (h?.phase === 'behind') at.push(60 - g.run.body.x); return !!g.run.visit; });
  expect(at[0]).toBeCloseTo(16, 1); expect(at[at.length - 1]).toBeGreaterThan(8.5);
});
