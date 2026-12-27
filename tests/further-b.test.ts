// Band B of the further things (1050 m and on): the rule of each. That every street with them is proved, that nobody new meets them and that the save remembers them is in tests/further.test.ts, for all of FRESH.
import { describe, expect, it } from 'vitest';
import type { GameEvent } from '../src/contract';
import { createBot, PERFECT } from '../src/core/bot';
import { timeToDecide } from '../src/core/gaps';
import { hicHeight, isLoud, walkSpeed } from '../src/core/physics';
import { createProgress } from '../src/core/run';
import { BODY, COMING, FRESH, GATE, PRAM, SIZE, STEP } from '../src/core/tuning';
import { TEXT_KEYS } from '../src/content/strings';
import { emptyStreet, hold, pass, put, until } from './play';

const has = (events: GameEvent[], type: GameEvent['type']): boolean => events.some(e => e.type === type);
/** Walks until his front is `ahead` metres from the thing. */
const upTo = (g: ReturnType<typeof emptyStreet>, x: number, ahead: number): GameEvent[] => until(g, () => g.run.body.x + BODY.half >= x - ahead, 9);
const calm = (g: ReturnType<typeof emptyStreet>): void => { g.run.body.clock = -9; }; // his own hiccup stays out of it

describe('the gate that listens', () => {
  const scene = (ahead = 9, save = createProgress()) => { const g = emptyStreet(1100, { save }), gate = put(g, 'gate', g.run.body.x + BODY.half + ahead); g.run.touched = true; calm(g); return { g, gate, save }; };
  it('is shut and too tall: whoever gets there quietly walks into it, and that is remembered', () => {
    const { g, gate, save } = scene(4); until(g, () => !!g.run.fallen, 3);
    expect(g.run.fallen).toMatchObject({ by: 'gate' }); expect(gate.harmless).toBe(false); expect(save.met).toContain('gate');
    expect(g.view().texts.some(t => /^fall\.gate\.[123]$/.test(t.key))).toBe(true);
    expect(SIZE.gate.hi).toBeGreaterThan(3.4 + BODY.stand); // no hiccup that he has goes over it
  });
  it('opens for a loud hiccup less than 6 m in front of it, in 0.4 s, and he walks through', () => {
    const { g, gate } = scene(); upTo(g, gate.x, GATE.hears - 0.1 + GATE.hold * walkSpeed(1100));
    const events = hold(g, GATE.hold + 0.02); expect(has(events, 'gateOpen')).toBe(true); expect(gate.caught).toBe(0);
    pass(g, GATE.opens / 2); expect(g.view().obstacles[0]).toMatchObject({ id: 'gate', open: expect.closeTo(0.5, 1) }); expect(gate.harmless).toBe(false);
    pass(g, GATE.opens / 2 + STEP); expect(gate.harmless).toBe(true);
    calm(g); until(g, () => g.run.body.x > gate.x + gate.w + 1, 5); expect(g.run.fallen).toBeUndefined(); expect(g.progress.met).toContain('gate');
  });
  it('shrugs off a small one, and hears nothing from further away', () => {
    const near = scene(); upTo(near.g, near.gate.x, 5); const small = hold(near.g, 0.3);
    expect(isLoud(hicHeight(0.3))).toBe(false); expect(has(small, 'gateDeaf')).toBe(true); expect(has(small, 'gateOpen')).toBe(false); expect(near.gate.caught).toBeUndefined();
    pass(near.g, 0.1); expect(near.g.view().obstacles[0]!.deaf).toBeGreaterThan(0);
    const far = scene(12); upTo(far.g, far.gate.x, GATE.hears + 0.3 + 0.6 * walkSpeed(1100)); const loud = hold(far.g, 0.6);
    expect(has(loud, 'gateOpen') || has(loud, 'gateDeaf')).toBe(false); expect(far.gate.caught).toBeUndefined();
  });
  it('does not open in time for one that comes too late: he is there before it is open', () => {
    const { g, gate } = scene(); upTo(g, gate.x, 0.9 + 0.55 * walkSpeed(1100)); hold(g, 0.55); // let go 0.9 m in front of it: he is there in 0.2 s
    until(g, () => !!g.run.fallen || g.run.body.x > gate.x + gate.w + 1, 3); expect(g.run.fallen).toMatchObject({ by: 'gate' });
  });
  it('is announced before it is seen, with time to decide, and a perfect player shouts early and walks through', () => {
    for (const x of [1050, 1500, 3000]) expect(timeToDecide('gate', SIZE.gate, x, walkSpeed(x))).toBeGreaterThan(COMING.least);
    for (const ahead of [7, 8.3, 9.6, 11, 12.4]) {
      const g = emptyStreet(1100), gate = put(g, 'gate', g.run.body.x + ahead), bot = createBot(g, PERFECT, 3); g.run.touched = true;
      const events: GameEvent[] = []; while (!g.run.fallen && g.run.body.x < gate.x + 3) { bot.play(); g.step(); events.push(...g.drainEvents()); }
      expect(g.run.fallen, `${ahead} m`).toBeUndefined(); expect(has(events, 'gateOpen'), `${ahead} m`).toBe(true);
    }
  });
  it('first stands at 1050 m, and has three excuses and a word from the house', () => {
    expect(FRESH.gate).toMatchObject({ from: 1050, first: 'gate' });
    for (const k of ['fall.gate.1', 'fall.gate.2', 'fall.gate.3', 'twice.gate', 'name.gate']) expect(TEXT_KEYS).toContain(k);
  });
});

describe('the baby asleep in a pram', () => {
  const scene = (ahead = 9, save = createProgress()) => { const g = emptyStreet(1100, { save }), pram = put(g, 'pram', g.run.body.x + BODY.half + ahead); g.run.touched = true; calm(g); return { g, pram, save }; };
  const v = walkSpeed(1100);
  it('is in nobody\'s way, and sleeps through his own hiccups: he walks past it, and now knows what it is called', () => {
    const { g, pram, save } = scene(3); g.run.body.clock = 1.6; // his own comes right beside it
    const events = until(g, () => g.run.body.x > pram.x + pram.w + 1.5, 5);
    expect(events.filter(e => e.type === 'hic')).toHaveLength(1); expect(g.run.fallen).toBeUndefined(); expect(has(events, 'pramStir')).toBe(false);
    expect(save.met).toContain('pram'); expect(g.view().texts.some(t => t.key === 'name.pram')).toBe(true);
  });
  it('is woken by a loud hiccup less than 5 m in front of it, and that is the end of the walk: nobody is hurt, every window opens', () => {
    const { g, pram, save } = scene(); upTo(g, pram.x, PRAM.hears - 0.2 + 0.55 * v); hold(g, 0.55);
    expect(g.run.fallen).toMatchObject({ by: 'pram', kind: 'bonk' }); expect(save.met).toContain('pram');
    expect(g.view().texts.some(t => /^fall\.pram\.[123]$/.test(t.key))).toBe(true);
    pass(g, 0.3); expect(g.view().obstacles[0]).toMatchObject({ id: 'pram', awake: expect.closeTo(0.6, 1) });
    expect(pram.x - g.run.body.x).toBeGreaterThan(3); // he never touched it
  });
  it('is woken from beside it too, but not from further away, and not once he is past', () => {
    const beside = scene(); upTo(beside.g, beside.pram.x, -0.4 + 0.55 * v); hold(beside.g, 0.55); expect(beside.g.run.fallen).toMatchObject({ by: 'pram' });
    const far = scene(12); upTo(far.g, far.pram.x, PRAM.hears + 0.3 + 0.6 * v); hold(far.g, 0.6); expect(far.g.run.fallen).toBeUndefined(); expect(far.pram.caught).toBeUndefined();
    const past = scene(4); upTo(past.g, past.pram.x, -(past.pram.w + 2 * BODY.half + 0.1) + 0.55 * v); hold(past.g, 0.55); expect(past.g.run.fallen).toBeUndefined();
  });
  it('turns over at a middling one, and does not even do that at a small one', () => {
    const mid = scene(); upTo(mid.g, mid.pram.x, 3 + 0.4 * v); const events = hold(mid.g, 0.4);
    expect(hicHeight(0.4)).toBeGreaterThan(PRAM.stirs); expect(isLoud(hicHeight(0.4))).toBe(false); expect(has(events, 'pramStir')).toBe(true); expect(mid.g.run.fallen).toBeUndefined();
    pass(mid.g, 0.4); expect(mid.g.view().obstacles[0]!.stir).toBeGreaterThan(0.2); pass(mid.g, PRAM.turns - 0.3); expect(mid.g.view().obstacles.find(o => o.id === 'pram')?.stir).toBeUndefined(); // and it sleeps on
    const small = scene(); upTo(small.g, small.pram.x, 3 + 0.15 * v); expect(has(hold(small.g, 0.15), 'pramStir')).toBe(false);
  });
  it('the way-finder tiptoes: a perfect player gets past a pram with a barrier in front of it and a bin behind it, wherever they stand', () => {
    for (const [fence, bin] of [[3, 0.9], [4.2, 1.2], [3.4, 0], [0, 0.9], [5.5, 2], [0, 0.2]] as const) for (const ahead of [11, 12.3]) {
      const g = emptyStreet(1100), x = g.run.body.x + ahead, pram = put(g, 'pram', x), bot = createBot(g, PERFECT, 3); g.run.touched = true;
      if (fence) put(g, 'barrier', x - fence); if (bin) put(g, 'bin', x + pram.w + bin);
      while (!g.run.fallen && g.run.body.x < x + 5) { bot.play(); g.step(); g.drainEvents(); }
      expect(g.run.fallen?.by, `barrier ${fence} m before, bin ${bin} m behind, ${ahead} m`).toBeUndefined(); expect(g.run.gags).toEqual([]);
    }
  });
  it('is announced before it is seen, first stands at 1080 m, and has its words', () => {
    for (const x of [1080, 1500, 3000]) expect(timeToDecide('pram', SIZE.pram, x, walkSpeed(x))).toBeGreaterThan(COMING.least);
    expect(FRESH.pram).toMatchObject({ from: 1080, first: 'pram', then: ['pram+bin'] });
    for (const k of ['fall.pram.1', 'fall.pram.2', 'fall.pram.3', 'twice.pram', 'name.pram']) expect(TEXT_KEYS).toContain(k);
  });
});
