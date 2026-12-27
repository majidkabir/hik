// Section 2, "He feels it coming": the view says how long until his own hiccup, in the last moments before it. It only looks; the walk is what it was.
import { describe, expect, it } from 'vitest';
import { poseOf } from '../src/art/hik';
import { createBot, PRACTISED } from '../src/core/bot';
import { createGame, type Game } from '../src/core/game';
import { EVENING, HIC, ROW, STEP } from '../src/core/tuning';
import { clear, emptyStreet, metAll, offer, pass, put, until } from './play';

const due = (g: Game): number | undefined => g.view().hik.due;

describe('his own hiccup', () => {
  it('is felt from 0.6 s before it, falls to 0, and then it comes: 200 times running', () => {
    const g = emptyStreet(0); let own = 0, felt: number[] = [], doors = 0;
    for (let i = 0; own < 200 && i < 400000; i++) {
      clear(g);
      const before = due(g);
      g.step();
      const hic = g.drainEvents().find(e => e.type === 'hic');
      if (before !== undefined) felt.push(before);
      if (!hic) { if (before !== undefined && g.run.body.holding) throw new Error('nobody holds here'); continue; }
      if (hic.how === 'house') { doors++; expect(before).toBeUndefined(); expect(felt).toEqual([]); continue; } // at a door the key counts it down, not his chest
      expect(hic.how).toBe('own'); own++;
      expect(before, `hic ${own}`).toBe(0); // it falls to 0, and in the next step it is out
      expect(felt).toHaveLength(Math.round(HIC.feels / STEP)); expect(felt[0]!).toBeLessThan(HIC.feels); expect(felt[0]!).toBeCloseTo(HIC.feels - STEP, 9);
      for (let k = 1; k < felt.length; k++) expect(felt[k - 1]! - felt[k]!).toBeCloseTo(STEP, 9); // one step nearer with every step: it never jumps, and never comes back
      expect(due(g)).toBeUndefined(); // he is in the air
      felt = [];
    }
    expect(own).toBe(200); expect(doors).toBeGreaterThan(10); expect(g.run.fallen).toBeUndefined();
  });
  it('and the aftershocks of one that slipped out, and the one that a kerb shakes loose', () => {
    const g = emptyStreet(100); g.press();
    const slip = until(g, () => !g.run.body.holding); expect(slip.some(e => e.type === 'hic' && e.how === 'slip')).toBe(true);
    until(g, () => !g.run.body.flying); expect(due(g)).toBeUndefined();
    let last: number | undefined;
    const after = until(g, () => { last = due(g) ?? last; return g.run.body.flying; });
    expect(after.some(e => e.type === 'hic' && e.how === 'after')).toBe(true); expect(last).toBe(0);
    const k = emptyStreet(100); pass(k, 0.3); put(k, 'kerb', k.run.body.x + 0.4);
    const stumbled = until(k, () => k.run.stumble > 0); expect(stumbled.some(e => e.type === 'stumble')).toBe(true); expect(due(k)).toBeUndefined();
    pass(k, HIC.afterEvery - HIC.feels + 0.1); expect(due(k)).toBeCloseTo(HIC.feels - 0.1, 1);
  });
  it('is not felt where none can come: held in, in the air, after water, cured, at a door, after a fall', () => {
    const soon = (dist = 100): Game => { const g = emptyStreet(dist); until(g, () => due(g) !== undefined && due(g)! < 0.3); return g; };
    const held = soon(); held.press(); expect(due(held)).toBeUndefined(); pass(held, 0.2); expect(due(held)).toBeUndefined();
    held.release(); expect(due(held)).toBeUndefined(); until(held, () => !held.run.body.flying); expect(due(held)).toBeUndefined(); // a new one is 2.5 s away
    const water = soon(); offer(water, 'water', water.run.body.x, 0.5); water.step(); expect(water.run.body.water).toBeGreaterThan(0);
    for (let i = 0; i < 7 / STEP; i++) { water.step(); expect(due(water)).toBeUndefined(); }
    const cured = soon(); offer(cured, 'boo', cured.run.body.x, 0.5); cured.step(); expect(cured.run.body.cured).toBeGreaterThan(0);
    for (let i = 0; i < 3.9 / STEP; i++) { cured.step(); expect(due(cured)).toBeUndefined(); } // also not in the last moments of it: that one is a surprise, and stays one
    const door = emptyStreet(40); until(door, () => !!door.run.visit); // from the gate on
    while (door.run.visit && !door.run.visit.landed) { expect(due(door)).toBeUndefined(); door.step(); }
    const fallen = soon(); put(fallen, 'bin', fallen.run.body.x + 0.3); until(fallen, () => !!fallen.run.fallen); expect(due(fallen)).toBeUndefined();
    const none = emptyStreet(0, { tonight: 'none' }); for (let i = 0; i < 6 / STEP; i++) { none.step(); expect(due(none)).toBeUndefined(); } // the evening without hiccups
  });
  it('between two steps it is as smooth as he is', () => {
    const g = emptyStreet(100); until(g, () => due(g) !== undefined && due(g)! < 0.3);
    const whole = g.view(1).hik.due!, half = g.view(0.5).hik.due!, was = g.view(0).hik.due!;
    expect(half - whole).toBeCloseTo(STEP / 2, 9); expect(was - whole).toBeCloseTo(STEP, 9); expect(whole / STEP).toBeCloseTo(Math.round(whole / STEP), 9); // whole steps
  });
});

describe('on his body', () => {
  const extra = { oneEye: false, family: 0, face: 1 };
  const walking = (g: Game, due?: number) => ({ ...g.view().hik, due });
  it('in the last half second his chest jumps twice and he stares; before that he walks as he always did', () => {
    const g = emptyStreet(100); pass(g, 0.7);
    const plain = poseOf(walking(g), false, 0, extra);
    expect(poseOf(walking(g, 0.55), false, 0, extra)).toEqual(plain);
    const at = (due: number) => poseOf(walking(g, due), false, 0, extra);
    for (const due of [0.44, 0.2]) { expect(at(due).body).toBeGreaterThan(plain.body + 6); expect(at(due).eyes).toBe('wide'); } // the two jumps
    for (const due of [0.33, 0.05]) { expect(at(due).body).toBeCloseTo(plain.body, 5); expect(at(due).eyes).toBe('wide'); } // between them, and just before it comes
    expect(at(0.2)).not.toEqual(plain);
  });
  it('with calm motion nothing jumps: he stares, and that is the sign', () => {
    const g = emptyStreet(100); pass(g, 0.7);
    const plain = poseOf(walking(g), true, 0, extra), poses = [0.5, 0.44, 0.33, 0.2, 0.05, 0].map(due => poseOf(walking(g, due), true, 0, extra));
    for (const p of poses) { expect(p).toEqual(poses[0]); expect(p.eyes).toBe('wide'); }
    expect(poses[0]).not.toEqual(plain);
    expect(poses[0]!.hat[1]).toBeGreaterThan(plain.hat[1] + 10); expect(poses[0]!.cheekL).toBeGreaterThan(5); // version 1.3, art: the still sign has to be caught from the corner of an eye, so it is on his outline: the hat hangs clear of his head, the cheeks are out. One picture for the whole half second
  });
  it('not while he holds one in: that face is his own', () => {
    const g = emptyStreet(100); pass(g, 0.7); g.press(); pass(g, 0.3);
    const held = g.view().hik; expect(held.due).toBeUndefined();
    expect(poseOf({ ...held, due: 0.2 }, false, 0, extra)).toEqual(poseOf(held, false, 0, extra));
  });
});

describe('the walk is the same, step for step', () => {
  // The steps at which his own hiccups came on the empty street of seed 5 in version 1.2.3, and where he was (the sixth is the first door)
  const WAS: [number, string, number][] = [[370, 'own', 7.82362], [742, 'own', 17.308968], [1113, 'own', 26.90518], [1482, 'own', 36.582954], [1850, 'own', 46.365052], [2302, 'house', 58.555618], [2748, 'own', 72.811762], [3111, 'own', 82.912036], [3472, 'own', 93.07348], [3832, 'own', 103.320756], [4190, 'own', 113.621935], [4547, 'own', 124.002351]];
  it('his hiccups come on the steps they came on before', () => {
    const g = createGame({ seed: 5, dist: 0 }), now: [number, string, number][] = [];
    for (let i = 0; now.length < WAS.length; i++) { clear(g); g.view(i % 2 ? 0.3 : 1); g.step(); for (const e of g.drainEvents()) if (e.type === 'hic') now.push([i, e.how, +g.run.body.x.toFixed(6)]); }
    expect(now).toEqual(WAS);
  });
  it('whether or not anybody looks at the picture', () => {
    const save = () => ({ ...metAll(), firstDone: true, walks: EVENING.from, lids: ROW.lids });
    const walk = (look: boolean): number[] => {
      const g = createGame({ seed: 4242, dist: 0, later: true, save: save() }), bot = createBot(g, PRACTISED, 9), trail: number[] = [];
      for (let i = 0; !g.run.fallen && g.run.body.x < 400; i++) { bot.play(); g.step(); g.drainEvents(); if (look) void g.view(i % 3 / 2).hik.due; if (i % 20 === 0) trail.push(g.run.body.x, g.run.body.y, g.run.body.clock); }
      return [...trail, g.run.t];
    };
    const seen = walk(true); expect(seen.length).toBeGreaterThan(300); expect(walk(false)).toEqual(seen);
  });
});
