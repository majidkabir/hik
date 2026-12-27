// Band B of the further things (1050 m and on): the rule of each. That every street with them is proved, that nobody new meets them and that the save remembers them is in tests/further.test.ts, for all of FRESH.
import { describe, expect, it } from 'vitest';
import type { GameEvent } from '../src/contract';
import { createBot, PERFECT } from '../src/core/bot';
import { entryTime, timeToDecide } from '../src/core/gaps';
import { airTime, hicHeight, isLoud, ownEvery, walkSpeed } from '../src/core/physics';
import { createProgress } from '../src/core/run';
import { Pace } from '../src/core/pace';
import { knocksAhead } from '../src/core/live';
import { BODY, COMING, CROSSING, FLOWERS, FRESH, GATE, HIC, JOGGER, LEAD, LID, PHRASES, PRAM, SEESAW, SIZE, SOFA, STEP, TROLLEY, WATCHMAN } from '../src/core/tuning';
import { leadUnder, lightAt } from '../src/core/way';
import { isTextKey } from '../src/content/strings';
import { createStreet } from '../src/core/street';
import { emptyStreet, hics, hold, pass, put, until } from './play';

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
  it('first stands at 1050 m, and has three excuses, a name and a word from the house', () => {
    expect(FRESH.gate).toMatchObject({ from: 1050, first: 'gate' });
    for (const k of ['fall.gate.1', 'fall.gate.2', 'fall.gate.3', 'note.gate', 'name.gate']) expect(isTextKey(k), k).toBe(true);
  });
});

describe('the baby asleep in a pram', () => {
  const scene = (ahead = 9, save = createProgress()) => { const g = emptyStreet(1100, { save }), pram = put(g, 'pram', g.run.body.x + BODY.half + ahead); g.run.touched = true; calm(g); return { g, pram, save }; };
  const v = walkSpeed(1100);
  it('is in nobody\'s way, and sleeps through his own hiccups: he walks past it, and the house has a word about it', () => {
    const { g, pram, save } = scene(3); g.run.body.clock = 1.6; // his own comes right beside it
    const events = until(g, () => g.run.body.x > pram.x + pram.w + 1.5, 5);
    expect(events.filter(e => e.type === 'hic')).toHaveLength(1); expect(g.run.fallen).toBeUndefined(); expect(has(events, 'pramStir')).toBe(false);
    expect(save.met).toContain('pram'); expect(g.view().texts.some(t => t.key === 'note.pram')).toBe(true);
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
    for (const k of ['fall.pram.1', 'fall.pram.2', 'fall.pram.3', 'note.pram', 'name.pram']) expect(isTextKey(k), k).toBe(true);
  });
});

describe('the shopping trolley', () => {
  const v = walkSpeed(1070);
  /** A trolley `ahead` metres in front of him. `air`: he hops so that he comes down in it. */
  const scene = (air: boolean, ahead = 5, save = createProgress()) => {
    const g = emptyStreet(1070, { save }), b = g.run.body, q = put(g, 'trolley', b.x + BODY.half + ahead); g.run.touched = true; calm(g);
    if (air) { pass(g, (ahead + BODY.half + q.w / 2) / v - airTime(HIC.low) - 0.12); hold(g, 0.1); }
    const events = air ? until(g, () => !!g.run.ride, 3) : [];
    return { g, q, b, events, save };
  };
  it('is in the way like a bin: whoever walks into it has walked into it, and a hop takes him over it', () => {
    const into = scene(false, 2); until(into.g, () => !!into.g.run.fallen, 3);
    expect(into.g.run.fallen).toMatchObject({ by: 'trolley', kind: 'trip' }); expect(into.g.view().texts.some(t => /^fall\.trolley\.[123]$/.test(t.key))).toBe(true); expect(into.save.met).toContain('trolley');
    const over = scene(false, 4); upTo(over.g, over.q.x, 0.9 + 0.4 * v); hold(over.g, 0.4); until(over.g, () => over.b.x > over.q.x + over.q.w + 1.5, 3);
    expect(over.g.run.fallen).toBeUndefined(); expect(over.g.run.ride).toBeUndefined(); expect(over.q.harmless).toBe(false);
  });
  it('rolls for 3 s at his own pace with whoever comes down in it: he sits, his hiccups rest, and then it stands on its nose and puts him down, rested', () => {
    const { g, q, b, events, save } = scene(true); b.clock = 1.9; // his own hic would be due in a moment
    expect(events).toContainEqual({ type: 'trolley', on: true }); expect(b.flying).toBe(false); expect(save.met).toContain('trolley'); expect(g.view().texts.some(t => t.key === 'note.trolley')).toBe(true);
    const x = b.x, more = pass(g, TROLLEY.ride - 0.1); expect(g.run.ride).toBeDefined(); expect(hics(more)).toEqual([]); expect(more.some(e => e.type === 'step')).toBe(false);
    expect(b.x - x).toBeCloseTo((TROLLEY.ride - 0.1) * v, 0); expect(q.x + q.w / 2).toBeCloseTo(b.x, 5); expect(b.y).toBe(0);
    expect(g.view().hik).toMatchObject({ cart: { key: q.key }, board: undefined, due: undefined }); expect(g.view().obstacles.find(o => o.id === 'trolley')).toMatchObject({ act: 1 });
    expect(pass(g, 0.15)).toContainEqual({ type: 'trolley', on: false, tipped: true }); expect(g.run.ride).toBeUndefined(); expect(b.clock).toBeLessThan(0.2); expect(g.view().hik.stumble).toBeGreaterThan(0);
    const at = q.x; pass(g, TROLLEY.tips / 2); expect(g.view().obstacles.find(o => o.id === 'trolley')!.tip).toBeCloseTo(0.5, 0); pass(g, 1); expect(q.x).toBe(at); expect(q.harmless).toBe(true); expect(g.run.fallen).toBeUndefined();
  });
  it('is low enough to pass under everything that hangs, and never puts him down under it', () => {
    const { g, b } = scene(true), x = b.x; for (const [id, d] of [['lamp', 2.5], ['washing', 5], ['hammock', 8.5]] as const) put(g, id, x + d);
    const lamp = put(g, 'lamp', x + TROLLEY.ride * v - 1); // his time is up a metre in front of this one
    const events = until(g, () => !g.run.ride, 6); expect(g.run.fallen).toBeUndefined(); expect(has(events, 'hat')).toBe(false);
    expect(b.x - BODY.half).toBeGreaterThan(lamp.x + lamp.w); expect(b.x - x).toBeLessThan(TROLLEY.ride * v + 1.5); // it rolled on until he was out from under it, and no further
    const foot = scene(false, 30); put(foot.g, 'lamp', foot.b.x + 2.5); until(foot.g, () => !!foot.g.run.fallen, 3); expect(foot.g.run.fallen).toMatchObject({ by: 'lamp' }); // on foot the same lamp post is a lamp post
  });
  it('goes no further than the next kerb, and sends bins and cones over on the way', () => {
    const { g, b } = scene(true), x = b.x, bin = put(g, 'bin', x + 2), cone = put(g, 'cone', x + 4), kerb = put(g, 'kerb', x + 6);
    const events = until(g, () => !g.run.ride, 4); expect(events.filter(e => e.type === 'strike')).toMatchObject([{ id: 'bin', n: 1 }, { id: 'cone', n: 2 }]); expect(bin.flat).toBeGreaterThan(0); expect(cone.flat).toBeGreaterThan(0);
    expect(events).toContainEqual({ type: 'trolley', on: false, tipped: true }); expect(has(events, 'stumble')).toBe(false); expect(kerb.harmless).toBe(true);
    expect(b.x + BODY.half).toBeCloseTo(kerb.x, 0); expect(g.run.t).toBeLessThan(TROLLEY.ride); expect(g.run.fallen).toBeUndefined();
  });
  it('is no help against what stands: a barrier is a barrier, and a hic takes him out of the trolley and over it as it would on foot', () => {
    const sat = scene(true); put(sat.g, 'barrier', sat.b.x + 5); until(sat.g, () => !!sat.g.run.fallen, 3); expect(sat.g.run.fallen).toMatchObject({ by: 'barrier' });
    const { g, q, b } = scene(true), fence = put(g, 'barrier', b.x + 5); upTo(g, fence.x, 1.2 + 0.6 * v);
    const events = hold(g, 0.6); expect(events).toContainEqual({ type: 'trolley', on: false }); expect(hics(events)).toMatchObject([{ how: 'let' }]); expect(b.flying).toBe(true);
    until(g, () => b.x > fence.x + 2, 3); expect(g.run.fallen).toBeUndefined(); expect(q.tipped).toBe(false); expect(q.x).toBeGreaterThan(fence.x - 3); // and the trolley rolls on a little by itself
  });
  it('swallows what he had let go in the air, and the x on the pavement does not lie about any of it', () => {
    const g = emptyStreet(1070), b = g.run.body, q = put(g, 'trolley', b.x + BODY.half + 5); g.run.touched = true; calm(g);
    pass(g, (5 + BODY.half + q.w / 2) / v - airTime(HIC.low) - 0.12); hold(g, 0.1); pass(g, 0.2); hold(g, 0.15); expect(b.waiting).toBeGreaterThan(0); // a second one, let go in the air
    expect(g.view().marks.find(m => m.kind === 'x')).toBeUndefined(); // it will be swallowed, so there is none to show
    const events = until(g, () => !!g.run.ride, 2); expect(hics(events)).toEqual([]); expect(b.waiting).toBe(0);
    b.clock = 1.5; pass(g, 1); expect(g.view().marks.filter(m => m.kind === 'x')).toEqual([]);
    until(g, () => g.view().marks.some(m => m.kind === 'x'), 6); const x = g.view().marks.find(m => m.kind === 'x')!.x, more = until(g, () => b.flying, 3);
    expect(hics(more)).toMatchObject([{ how: 'own' }]); expect(b.x).toBeCloseTo(x, 1); expect(g.run.t).toBeGreaterThan(TROLLEY.ride + ownEvery(1070) - 0.3);
  });
  it('first stands at 1100 m; for whoever knows it there is a sentence: a trolley and two lamp posts', () => {
    expect(FRESH.trolley).toMatchObject({ from: 1100, first: 'trolley' }); expect(PHRASES.shopping).toMatchObject({ ids: ['trolley', 'lamp', 'lamp'] });
    for (const k of ['fall.trolley.1', 'fall.trolley.2', 'fall.trolley.3', 'note.trolley', 'name.trolley']) expect(isTextKey(k), k).toBe(true);
    let said = 0;
    for (let seed = 1; seed <= 8 && !said; seed++) { const street = createStreet(seed, { later: true, rows: true, known: ['trolley'] }); for (let x = 900; x < 1500; x = street.at(x).door) said += street.at(x).things.filter(t => t.phrase === 'shopping' && t.id === 'trolley').length; }
    expect(said).toBeGreaterThan(0);
  });
});

describe('the pedestrian light', () => {
  const v = walkSpeed(1070), ROUND = CROSSING.green + CROSSING.red;
  /** A light whose post is `ahead` metres in front of him, `beat` seconds into its round when it begins. */
  const scene = (beat: number, ahead = 8, save = createProgress()) => { const g = emptyStreet(1070, { save }), q = put(g, 'crossing', g.run.body.x + BODY.half + ahead); q.beat = beat; g.run.touched = true; calm(g); return { g, q, save }; };
  const light = (g: ReturnType<typeof emptyStreet>) => g.view().obstacles.find(o => o.id === 'crossing')!;
  it('begins its round when he is 8 m away: 2.1 s of green man, flashing for the last second, then 1.6 s of red man, and 0.4 s after him a car across the pavement', () => {
    const { g, q } = scene(0, 9); expect(light(g).light).toBe('green'); expect(light(g).change).toBeUndefined(); expect(light(g).car).toBeUndefined(); expect(q.caught).toBeUndefined();
    upTo(g, q.x, CROSSING.wakes); expect(q.caught).toBe(0);
    expect(pass(g, 1.05).filter(e => e.type === 'crossing')).toEqual([]); expect(pass(g, 0.1)).toContainEqual({ type: 'crossing', light: 'warn' });
    pass(g, 0.45); expect(light(g)).toMatchObject({ light: 'green', change: expect.closeTo(0.5, 1) }); expect(q.act).toBe(0.25);
    expect(pass(g, 0.55)).toContainEqual({ type: 'crossing', light: 'red' }); expect(light(g).light).toBe('red'); expect(light(g).car).toBeLessThan(0.3); expect(q.act).toBe(0.5);
    pass(g, CROSSING.comes); expect(light(g)).toMatchObject({ light: 'red', car: 1 }); expect(q.act).toBe(1);
    for (const [beat, since, red, solid] of [[0, 2.09, false, false], [0, 2.11, true, false], [0, 2.51, true, true], [0, 3.69, true, true], [0, 3.71, false, false], [1.8, 0.35, true, false], [1.8, 2, false, false]] as const) expect(lightAt(beat, since), `${beat} ${since}`).toMatchObject({ red, solid });
    expect(lightAt(0, ROUND + 0.1).car).toBeGreaterThan(0); expect(lightAt(0, ROUND + CROSSING.backs + 0.01).car).toBe(0); expect(lightAt(0, 0.1).car).toBe(0); // it backs away, and was never there before its first red
  });
  it('on green he walks through; on red, on his feet, he walks into the bonnet; in the air over it nothing happens', () => {
    const green = scene(2.2); until(green.g, () => green.g.run.body.x > green.q.x + 3.5, 5); expect(green.g.run.fallen).toBeUndefined(); expect(green.save.met).toContain('crossing'); expect(green.g.view().texts.some(t => t.key === 'note.crossing')).toBe(true);
    const red = scene(1); until(red.g, () => !!red.g.run.fallen, 5); expect(red.g.run.fallen).toMatchObject({ by: 'crossing', kind: 'trip' }); expect(red.q.act).toBe(1);
    expect(red.g.run.body.x + BODY.half).toBeCloseTo(red.q.x + CROSSING.at, 1); expect(red.g.view().texts.some(t => /^fall\.crossing\.[123]$/.test(t.key))).toBe(true);
    const over = scene(1); upTo(over.g, over.q.x + CROSSING.at, 0.6 + 0.55 * v); hold(over.g, 0.55); until(over.g, () => !over.g.run.body.flying, 3);
    expect(over.g.run.fallen).toBeUndefined(); expect(over.g.run.body.x - BODY.half).toBeGreaterThan(over.q.x + CROSSING.at + CROSSING.wide); expect(over.q.act).toBe(1); // the car was there all the while
    const early = scene(0.05); until(early.g, () => early.g.run.body.x > early.q.x + 3.5, 5); expect(early.g.run.fallen).toBeUndefined(); // the red man came on as he went through, and the car a moment after he was out
  });
  it('a green man who is not flashing when he has to decide is still safe when he is through', () => {
    const slow = walkSpeed(FRESH.crossing!.from - 200), lead = entryTime('crossing', { w: CROSSING.wide, lo: 0, hi: SIZE.crossing.hi }, slow), across = (CROSSING.wide + 2 * BODY.half) / slow; // at his slowest: the hold and the rise that the bonnet needs, and then the bonnet
    expect(CROSSING.warns + CROSSING.comes).toBeGreaterThan(lead + across + 0.1);
    for (let p = 0; p < ROUND; p += 0.01) { const now = lightAt(p, 0); if (now.red || now.warn !== undefined) continue; for (let t = lead; t < lead + across; t += 0.01) expect(lightAt(p, t).solid, `${p.toFixed(2)} + ${t.toFixed(2)}`).toBe(false); }
  });
  it('the way-finder knows its round: at every moment it can begin, a perfect player gets past, sometimes by doing nothing', () => {
    let hops = 0, walks = 0;
    for (let i = 0; i < CROSSING.beats; i++) for (const ahead of [11, 12.7]) {
      const g = emptyStreet(1070), q = put(g, 'crossing', g.run.body.x + ahead), bot = createBot(g, PERFECT, 3); q.beat = i * ROUND / CROSSING.beats; g.run.touched = true; g.run.body.clock = i % 2 ? 0 : 1; let flew = false;
      while (!g.run.fallen && g.run.body.x < q.x + 4) { bot.play(); g.step(); for (const e of g.drainEvents()) if (e.type === 'hic' && e.how === 'let' && g.run.body.x > q.x - 4) flew = true; }
      expect(g.run.fallen?.by, `beat ${i}, ${ahead} m`).toBeUndefined(); if (flew) hops++; else walks++;
    }
    expect(hops).toBeGreaterThan(2); expect(walks).toBeGreaterThan(2);
  });
  it('is announced before it is seen, first stands at 1130 m, and has its words', () => {
    for (const x of [1130, 1500, 3000]) expect(timeToDecide('crossing', SIZE.crossing, x, walkSpeed(x))).toBeGreaterThan(COMING.least);
    expect(FRESH.crossing).toMatchObject({ from: 1130, first: 'crossing' });
    for (const k of ['fall.crossing.1', 'fall.crossing.2', 'fall.crossing.3', 'note.crossing', 'name.crossing']) expect(isTextKey(k), k).toBe(true);
  });
});

describe('the seesaw', () => {
  const v = walkSpeed(1070);
  /** A seesaw `ahead` metres in front of him. `hop`: he lets go a hold of so many seconds so that he comes down `on` metres along it. */
  const scene = (hop = 0, on = 0.45, ahead = 6, save = createProgress()) => {
    const g = emptyStreet(1070, { save }), b = g.run.body, q = put(g, 'seesaw', b.x + BODY.half + ahead); g.run.touched = true; calm(g);
    if (hop) { const air = airTime(hicHeight(hop)), down = air / 2 + Math.sqrt(2 * (hicHeight(hop) - q.hi + 0.1) / HIC.gravity); pass(g, (ahead + BODY.half + on) / v - down - hop); hold(g, hop); }
    return { g, q, b, save };
  };
  it('cannot be walked into, and is too long to hop: whoever does not come down on its near end ends there', () => {
    const into = scene(); until(into.g, () => !!into.g.run.fallen, 3); expect(into.g.run.fallen).toMatchObject({ by: 'seesaw', kind: 'trip' }); expect(into.g.view().texts.some(t => /^fall\.seesaw\.[123]$/.test(t.key))).toBe(true);
    const long = scene(0.9, 1.9); until(long.g, () => !!long.g.run.fallen || long.b.x > long.q.x + 6, 3); expect(long.g.run.fallen).toMatchObject({ by: 'seesaw' }); // the fullest hop there is comes down on the far half of it
    expect(SIZE.seesaw.w).toBeGreaterThan(2 * SEESAW.near);
  });
  it('goes over when he comes down on its near end: the bin on the far end is off, and the plank throws him on like a lid, over the rest of itself', () => {
    for (const [hop, on] of [[0.3, 0.45], [0.2, 0.1], [0.5, 0.8], [0.18, 0.3]] as const) {
      const { g, q, b, save } = scene(hop, on), events = until(g, () => q.off !== undefined || !!g.run.fallen, 3);
      expect(g.run.fallen, `${hop} ${on}`).toBeUndefined(); expect(events).toContainEqual({ type: 'seesaw' }); expect(events.find(e => e.type === 'bounce')).toMatchObject({ id: 'seesaw', n: 1 });
      expect(q.harmless).toBe(true); expect(b.flying).toBe(true); expect(save.met).toContain('seesaw'); expect(g.view().texts.some(t => t.key === 'note.seesaw')).toBe(true);
      pass(g, SEESAW.tips); expect(g.view().obstacles.find(o => o.id === 'seesaw')).toMatchObject({ tilt: -1, fling: expect.closeTo(SEESAW.tips / SEESAW.flies, 1) });
      until(g, () => !b.flying, 3); expect(b.x - BODY.half, `${hop} ${on}`).toBeGreaterThan(q.x + q.w); expect(g.run.fallen).toBeUndefined(); expect(g.run.chain).toBe(0); // one lid, and the pavement again
    }
    const waits = scene(); expect(waits.g.view().obstacles[0]).toMatchObject({ id: 'seesaw', tilt: 1 }); expect(waits.g.view().obstacles[0]!.fling).toBeUndefined();
  });
  it('the way-finder comes down on it, wherever his own hiccup stands, and the o on the pavement stands on its near end', () => {
    for (const ahead of [9, 10.3, 11.6, 13]) for (const head of [0, 0.7, 1.4]) {
      const g = emptyStreet(1070), q = put(g, 'seesaw', g.run.body.x + ahead), bot = createBot(g, PERFECT, 3); g.run.touched = true; g.run.body.clock = head; let lid = false;
      while (!g.run.fallen && g.run.body.x < q.x + 6) { bot.play(); g.step(); for (const e of g.drainEvents()) if (e.type === 'seesaw') lid = true; }
      expect(g.run.fallen?.by, `${ahead} m, ${head} s`).toBeUndefined(); expect(lid, `${ahead} m, ${head} s`).toBe(true);
    }
    const { g, q, b } = scene(); until(g, () => b.x + BODY.half > q.x - 2.6, 3); g.press(); pass(g, 0.3);
    const o = g.view().marks.find(m => m.kind === 'o')!; expect(o.x).toBeGreaterThan(q.x - BODY.half); expect(o.x).toBeLessThan(q.x + SEESAW.near + BODY.half); expect(o.y).toBeCloseTo(q.hi, 1);
  });
  it('first stands at 1160 m, a whole foot on its edge counts, and it has its words', () => {
    expect(FRESH.seesaw).toMatchObject({ from: 1160, first: 'seesaw' }); expect(LID.row).toBeGreaterThan(LID.grace);
    for (const k of ['fall.seesaw.1', 'fall.seesaw.2', 'fall.seesaw.3', 'note.seesaw', 'name.seesaw']) expect(isTextKey(k), k).toBe(true);
  });
});

describe('the flower bed', () => {
  const v = walkSpeed(1070);
  const scene = (ahead = 4, save = createProgress()) => { const g = emptyStreet(1070, { save }), b = g.run.body, q = put(g, 'flowers', b.x + BODY.half + ahead); g.run.touched = true; calm(g); return { g, q, b, save }; };
  it('is in nobody\'s way; when the middle of his feet is a metre along it he sneezes, and the sneeze throws him half a metre back, once', () => {
    const { g, q, b, save } = scene(), pace = new Pace(b.x, g.run.street.speed, knocksAhead(g.run.live, b.x)), t0 = g.run.t;
    upTo(g, q.x, 1); expect(g.view().obstacles[0]!.puff).toBeGreaterThan(0.1); expect(q.caught).toBeUndefined();
    const events = until(g, () => q.caught !== undefined, 2), at = b.x; expect(events).toContainEqual({ type: 'sneeze' });
    expect(at).toBeGreaterThan(q.x + FLOWERS.at - FLOWERS.back - 0.01); expect(at).toBeLessThan(q.x + FLOWERS.at - FLOWERS.back + 0.05); expect(g.view().hik.stumble).toBeGreaterThan(0);
    const more = pass(g, 0.6); expect(has(more, 'sneeze')).toBe(false); expect(g.run.fallen).toBeUndefined(); expect(g.view().obstacles[0]!.blown).toBeCloseTo(1 - 0.6 / FLOWERS.lies, 1);
    expect(b.x).toBeCloseTo(pace.xAt(g.run.t - t0), 6); expect(pace.timeAt(q.x + 3)).toBeCloseTo((q.x + 3 - (b.x - 0)) / v + (g.run.t - t0), 2); // whoever reckons ahead knows where he will be, to the hair
    expect(save.met).toContain('flowers'); expect(g.view().texts.some(t => t.key === 'note.flowers')).toBe(true);
  });
  it('throws him back in the air too: a hop that is in the air there comes down half a metre shorter, and the o on the pavement knew', () => {
    const lands = (bed: boolean): { x: number; o: number } => { const g = emptyStreet(1070), b = g.run.body, x0 = b.x; if (bed) put(g, 'flowers', x0 + 3); calm(g); pass(g, 0.2); g.press(); pass(g, 0.5); const o = g.view().marks.find(m => m.kind === 'o')!.x; g.release(); until(g, () => b.flying); until(g, () => !b.flying); return { x: b.x - x0, o: o - x0 }; };
    const plain = lands(false), bed = lands(true);
    expect(plain.x - bed.x).toBeCloseTo(FLOWERS.back, 1); expect(bed.o).toBeCloseTo(bed.x, 1); expect(plain.o).toBeCloseTo(plain.x, 1);
  });
  it('is blamed for whatever stops him within 1.5 s of the sneeze', () => {
    const { g, q } = scene(); put(g, 'bin', q.x + FLOWERS.at + 2.5); until(g, () => !!g.run.fallen, 4);
    expect(g.run.fallen).toMatchObject({ by: 'bin' }); expect(g.view().texts.some(t => /^fall\.flowers\.[123]$/.test(t.key))).toBe(true);
  });
  it('the way-finder knows where he is thrown back: a perfect player gets past a bed with a bin right behind it, and a barrier before it, wherever they stand', () => {
    for (const [fence, bin] of [[0, 0.3], [0, 1.1], [3, 0.6], [2.2, 0], [0, 2], [4, 1.5]] as const) for (const ahead of [9, 10.3, 11.6]) for (const head of [0, 1]) {
      const g = emptyStreet(1070), x = g.run.body.x + ahead, q = put(g, 'flowers', x), bot = createBot(g, PERFECT, 3); g.run.touched = true; g.run.body.clock = head;
      if (fence) put(g, 'barrier', x - fence); if (bin) put(g, 'bin', x + q.w + bin);
      while (!g.run.fallen && g.run.body.x < x + 7) { bot.play(); g.step(); g.drainEvents(); }
      expect(g.run.fallen?.by, `barrier ${fence} m before, bin ${bin} m behind, ${ahead} m, ${head} s`).toBeUndefined(); expect(g.run.gags).toEqual([]);
    }
  });
  it('first stands at 1190 m, and has its words', () => {
    expect(FRESH.flowers).toMatchObject({ from: 1190, first: 'flowers', then: ['flowers+bin'] });
    for (const k of ['fall.flowers.1', 'fall.flowers.2', 'fall.flowers.3', 'note.flowers', 'name.flowers']) expect(isTextKey(k), k).toBe(true);
  });
});

describe('the night watchman', () => {
  const v = walkSpeed(1070);
  const scene = (ahead = 9, save = createProgress()) => { const g = emptyStreet(1070, { save }), b = g.run.body, q = put(g, 'watchman', b.x + BODY.half + ahead); g.run.touched = true; calm(g); return { g, q, b, save }; };
  it('sleeps beside a pole that lies low across the pavement: whoever walks into it has walked into it, and a long hop takes him over the lot', () => {
    const into = scene(3); until(into.g, () => !!into.g.run.fallen, 3); expect(into.g.run.fallen).toMatchObject({ by: 'watchman', kind: 'trip' }); expect(into.g.view().texts.some(t => /^fall\.watchman\.[123]$/.test(t.key))).toBe(true);
    const { g, q, b, save } = scene(); upTo(g, q.x, 0.5 + 0.45 * v); const events = hold(g, 0.45); expect(events).toContainEqual({ type: 'watchman' }); // his own hop wakes the man
    until(g, () => !b.flying, 3); expect(g.run.fallen).toBeUndefined(); expect(b.x - BODY.half).toBeGreaterThan(q.x + q.w); expect(q.lo).toBe(0); // and the pole stayed where it was while he was over it
    pass(g, 1); expect(q.lo).toBe(0); expect(save.met).toContain('watchman'); expect(g.view().texts.some(t => t.key === 'note.watchman')).toBe(true);
  });
  it('is woken by any hiccup less than 6 m in front of the pole; when the gentleman is on his feet again he lifts it, and then it hangs: duck under', () => {
    const { g, q, b } = scene(); upTo(g, q.x, 5.6 + 0.1 * v); const events = hold(g, 0.1); expect(events).toContainEqual({ type: 'watchman' }); expect(q.caught).toBe(0);
    pass(g, 0.2); expect(b.flying).toBe(true); expect(q.off).toBeUndefined(); expect(g.view().obstacles[0]).toMatchObject({ wake: 1, lift: 0, lo: 0 }); // awake, and waiting for him to come down
    until(g, () => !b.flying, 2); expect(pass(g, WATCHMAN.lifts + 0.05)).toContainEqual({ type: 'watchman', up: true }); expect(g.view().obstacles[0]).toMatchObject({ lift: 1, lo: WATCHMAN.under, hi: WATCHMAN.over });
    g.press(); until(g, () => b.x - BODY.half > q.x + q.w, 3); expect(g.run.fallen).toBeUndefined(); g.release(); // held in, and under it
    const stands = scene(); upTo(stands.g, stands.q.x, 5.6 + 0.1 * v); hold(stands.g, 0.1); until(stands.g, () => !!stands.g.run.fallen, 4); expect(stands.g.run.fallen).toMatchObject({ by: 'watchman', kind: 'bonk' }); // standing up straight he meets it with his head
    const far = scene(12); upTo(far.g, far.q.x, WATCHMAN.hears + 0.3 + 0.1 * v); expect(has(hold(far.g, 0.1), 'watchman')).toBe(false);
  });
  it('never finishes lifting while somebody is at the pole: what is down when he gets there stays down', () => {
    const { g, q, b } = scene(); upTo(g, q.x, 2.6 + 0.1 * v); hold(g, 0.1); until(g, () => !b.flying, 2); // he comes down 0.2 m in front of it
    expect(b.x + BODY.half).toBeGreaterThan(q.x - 0.5); g.press(); pass(g, 0.02); g.release(); // and is off again at once: over the lot? No: a tap is too small
    until(g, () => !!g.run.fallen || b.x > q.x + 3, 3); expect(q.lo).toBe(0); expect(g.run.fallen).toMatchObject({ by: 'watchman', kind: 'trip' });
  });
  it('the way-finder knows which it will be: a perfect player gets past, over the pole or under it, wherever his own hiccup stands', () => {
    let under = 0, over = 0;
    for (const ahead of [9, 10.3, 11.6, 13, 14.5]) for (const head of [0, 0.5, 1, 1.5]) {
      const g = emptyStreet(1070), q = put(g, 'watchman', g.run.body.x + ahead), bot = createBot(g, PERFECT, 3), b = g.run.body; g.run.touched = true; b.clock = head; let ducked = false;
      while (!g.run.fallen && b.x < q.x + 4) { bot.play(); g.step(); g.drainEvents(); if (q.lo > 0 && !b.flying && b.x > q.x && b.x < q.x + q.w) ducked = true; }
      expect(g.run.fallen?.by, `${ahead} m, ${head} s`).toBeUndefined(); if (ducked) under++; else over++;
    }
    expect(under + over).toBe(20); expect(over).toBeGreaterThan(0);
    for (const ahead of [8, 9.3, 10.6]) { // and when the pole is up already, he holds it in and goes under
      const g = emptyStreet(1070), q = put(g, 'watchman', g.run.body.x + ahead), bot = createBot(g, PERFECT, 3), b = g.run.body; g.run.touched = true; Object.assign(q, { caught: 1, off: 1, lo: WATCHMAN.under, hi: WATCHMAN.over }); let ducked = false;
      while (!g.run.fallen && b.x < q.x + 4) { bot.play(); g.step(); g.drainEvents(); if (!b.flying && b.holding && b.x > q.x && b.x < q.x + q.w) ducked = true; }
      expect(g.run.fallen?.by, `up, ${ahead} m`).toBeUndefined(); expect(ducked, `up, ${ahead} m`).toBe(true);
    }
  });
  it('first stands at 1280 m, and has its words', () => {
    expect(FRESH.watchman).toMatchObject({ from: 1280, first: 'watchman' });
    for (const k of ['fall.watchman.1', 'fall.watchman.2', 'fall.watchman.3', 'note.watchman', 'name.watchman']) expect(isTextKey(k), k).toBe(true);
  });
});

describe('the removal men and their sofa', () => {
  const v = walkSpeed(1070);
  /** A sofa `ahead` metres in front of him. `hop`: he lets go a hold of so many seconds so that he comes down `on` metres along it. */
  const scene = (hop = 0, on = 1.3, ahead = 7, save = createProgress()) => {
    const g = emptyStreet(1070, { save }), b = g.run.body, q = put(g, 'sofa', b.x + BODY.half + ahead); g.run.touched = true; calm(g);
    if (hop) { const h = hicHeight(hop), down = airTime(h) / 2 + Math.sqrt(2 * (h - q.hi + 0.1) / HIC.gravity); pass(g, (ahead + BODY.half + on) / v - down - hop); hold(g, hop); }
    return { g, q, b, save };
  };
  it('is not to be walked into, and a small hop ends against it', () => {
    const into = scene(); until(into.g, () => !!into.g.run.fallen, 3); expect(into.g.run.fallen).toMatchObject({ by: 'sofa', kind: 'trip' }); expect(into.g.view().texts.some(t => /^fall\.sofa\.[123]$/.test(t.key))).toBe(true);
    const low = scene(); upTo(low.g, low.q.x, 0.8 + 0.1 * v); hold(low.g, 0.1); until(low.g, () => !!low.g.run.fallen || low.b.x > low.q.x + 5, 3); expect(low.g.run.fallen).toMatchObject({ by: 'sofa' });
  });
  it('carries whoever comes down on it for 2 s at his own pace, sitting where he landed: his hiccups rest, what stands in the way steps aside, and then it throws him on like a lid', () => {
    for (const [hop, on] of [[0.6, 1.3], [0.5, 0.5], [0.8, 2.1]] as const) {
      const { g, q, b, save } = scene(hop, on), events = until(g, () => !!g.run.ride || !!g.run.fallen, 3);
      expect(g.run.fallen, `${hop} ${on}`).toBeUndefined(); expect(events).toContainEqual({ type: 'sofa', on: true }); expect(b.flying).toBe(false); expect(save.met).toContain('sofa');
      const x = b.x, bin = put(g, 'bin', x + 5), sat = b.x - q.x; b.clock = 1.9;
      const more = pass(g, SOFA.carry - 0.1); expect(g.run.ride).toBeDefined(); expect(hics(more)).toEqual([]); expect(b.x - x).toBeCloseTo((SOFA.carry - 0.1) * v, 0); expect(b.x - q.x).toBeCloseTo(sat, 5);
      expect(bin.away).toBe(true); expect(g.view().hik).toMatchObject({ sofa: { key: q.key }, due: undefined });
      const off = pass(g, 0.15); expect(off).toContainEqual({ type: 'sofa', on: false }); expect(off.find(e => e.type === 'bounce')).toMatchObject({ id: 'sofa' }); expect(b.flying).toBe(true); expect(q.harmless).toBe(true);
      until(g, () => !b.flying, 3); expect(b.x - BODY.half).toBeGreaterThan(q.x + q.w); expect(g.run.fallen).toBeUndefined();
    }
  });
  it('lets a hic of his own take him off it sooner', () => {
    const { g, q, b } = scene(0.6); until(g, () => !!g.run.ride, 3); pass(g, 0.5); const events = hold(g, 0.3);
    expect(events).toContainEqual({ type: 'sofa', on: false }); expect(hics(events)).toMatchObject([{ how: 'let' }]); expect(g.run.ride).toBeUndefined(); expect(q.harmless).toBe(true); until(g, () => !b.flying, 3); expect(g.run.fallen).toBeUndefined();
  });
  it('the way-finder comes down on it, wherever his own hiccup stands, and the o on the pavement stands on its seat', () => {
    for (const ahead of [10, 11.3, 12.6, 14]) for (const head of [0, 0.7, 1.4]) {
      const g = emptyStreet(1070), q = put(g, 'sofa', g.run.body.x + ahead), bot = createBot(g, PERFECT, 3); g.run.touched = true; g.run.body.clock = head; let sat = false;
      while (!g.run.fallen && g.run.body.x < q.x + 6) { bot.play(); g.step(); for (const e of g.drainEvents()) if (e.type === 'sofa' && e.on) sat = true; }
      expect(g.run.fallen?.by, `${ahead} m, ${head} s`).toBeUndefined(); expect(sat, `${ahead} m, ${head} s`).toBe(true);
    }
    const { g, q, b } = scene(); until(g, () => b.x + BODY.half > q.x - 3.6, 3); g.press(); pass(g, 0.6);
    const o = g.view().marks.find(m => m.kind === 'o')!; expect(o.x).toBeGreaterThan(q.x - BODY.half); expect(o.x).toBeLessThan(q.x + q.w + BODY.half); expect(o.y).toBeCloseTo(q.hi, 1);
  });
  it('is announced before it is seen, first stands at 1220 m, and has its words', () => {
    for (const x of [1220, 1500, 3000]) expect(timeToDecide('sofa', SIZE.sofa, x, walkSpeed(x))).toBeGreaterThan(COMING.least);
    expect(FRESH.sofa).toMatchObject({ from: 1220, first: 'sofa' });
    for (const k of ['fall.sofa.1', 'fall.sofa.2', 'fall.sofa.3', 'note.sofa', 'name.sofa']) expect(isTextKey(k), k).toBe(true);
  });
});

describe('the jogger with a dog on a lead', () => {
  const v = walkSpeed(1070), closing = v + JOGGER.speed;
  /** They are on their way already, the dog's nose `ahead` metres in front of him. */
  const scene = (ahead = 8, save = createProgress()) => { const g = emptyStreet(1070, { save }), b = g.run.body, q = put(g, 'lead', b.x + BODY.half + ahead); q.running = true; g.run.touched = true; calm(g); return { g, q, b, save }; };
  /** He lets go a hold of so many seconds with the dog's nose `at` metres in front of him. */
  const over = (held: number, at: number) => { const s = scene(); until(s.g, () => s.q.x - s.b.x - BODY.half <= at + held * closing, 5); hold(s.g, held); until(s.g, () => !!s.g.run.fallen || s.b.x - BODY.half > s.q.x + s.q.w + 0.5, 4); return s; };
  it('comes towards him at her pace, the dog in front: low, then the lead going up, then she', () => {
    const { g, q, b } = scene(), x = q.x; pass(g, 0.5); expect(x - q.x).toBeCloseTo(0.5 * JOGGER.speed, 2);
    expect(leadUnder(-1, -0.1)).toBe(0); expect(leadUnder(-0.4, 0.1)).toBe(LEAD.dog); expect(leadUnder(0.8, 1.2)).toBeGreaterThan(LEAD.low); expect(leadUnder(0.8, 1.2)).toBeLessThan(LEAD.high); expect(leadUnder(1.2, 1.7)).toBe(SIZE.lead.hi); expect(leadUnder(2.2, 2.7)).toBe(0);
    const events = until(g, () => q.x - b.x - BODY.half < LEAD.sees - 0.05, 3); expect(events).toContainEqual({ type: 'leadTug' }); pass(g, LEAD.pulls); expect(g.view().obstacles[0]).toMatchObject({ id: 'lead', tug: 1 });
  });
  it('one long hiccup goes over all of it, and the dog looks up after him', () => {
    const { g, save } = over(0.85, 0.75); expect(g.run.fallen).toBeUndefined(); expect(save.met).toContain('lead'); expect(g.view().texts.some(t => t.key === 'note.lead')).toBe(true);
    expect(g.view().obstacles.find(o => o.id === 'lead')!.glad).toBeGreaterThan(0);
  });
  it('whoever walks into the dog, or comes down on the lead, or meets her in the air, ends there', () => {
    const into = scene(3); until(into.g, () => !!into.g.run.fallen, 3); expect(into.g.run.fallen).toMatchObject({ by: 'lead', kind: 'trip' }); expect(into.g.view().texts.some(t => /^fall\.lead\.[123]$/.test(t.key))).toBe(true);
    const line = over(0.12, 0.9); expect(line.g.run.fallen).toMatchObject({ by: 'lead' }); expect(line.b.x + BODY.half).toBeGreaterThan(line.q.x + LEAD.collar); // over the dog, and not the bit between
    const her = over(0.3, 0.7); expect(her.g.run.fallen).toMatchObject({ by: 'lead' }); expect(her.b.x + BODY.half).toBeGreaterThan(her.q.x + 1);
  });
  it('leaves 0.16 s or more in which to let go, from the slowest place where they can stand to the fastest', () => {
    for (const speed of [walkSpeed(FRESH.lead!.from - 200), walkSpeed(5000)]) {
      let best = 0;
      for (let held = 0.5; held <= HIC.full; held += 0.05) {
        const h = hicHeight(held), y = (t: number) => Math.max(0, t * (Math.sqrt(2 * HIC.gravity * h) - HIC.gravity * t / 2)); let good = 0;
        for (let at = 0; at < 4; at += 0.005 * (speed + JOGGER.speed)) { let ok = true; for (let t = 0; t < 1.5 && ok; t += 0.005) { const front = t * (speed + JOGGER.speed) - at; if (y(t) <= leadUnder(front - 2 * BODY.half, front) && front > 0 && front < SIZE.lead.w + 2 * BODY.half) ok = false; } if (ok) good += 0.005; }
        best = Math.max(best, good);
      }
      expect(best).toBeGreaterThan(0.16);
    }
  });
  it('the way-finder goes over them, wherever his own hiccup stands', () => {
    for (const ahead of [14, 15.3, 16.6]) for (const head of [0, 0.7, 1.4]) {
      const g = emptyStreet(1070), q = put(g, 'lead', g.run.body.x + ahead), bot = createBot(g, PERFECT, 3); g.run.touched = true; g.run.body.clock = head;
      while (!g.run.fallen && g.run.body.x < q.x + 4) { bot.play(); g.step(); g.drainEvents(); }
      expect(g.run.fallen?.by, `${ahead} m, ${head} s`).toBeUndefined(); expect(g.run.gags).toEqual([]);
    }
  });
  it('is heard and announced before it is seen, first stands at 1250 m, and has its words', () => {
    const { g } = scene(14); expect(until(g, () => !!g.view().coming?.length, 4)).toContainEqual({ type: 'joggerHi' }); expect(g.view().coming).toMatchObject([{ id: 'lead' }]);
    for (const x of [1250, 1500, 3000]) expect(timeToDecide('lead', SIZE.lead, x, walkSpeed(x))).toBeGreaterThan(COMING.least);
    expect(FRESH.lead).toMatchObject({ from: 1250, first: 'lead' });
    for (const k of ['fall.lead.1', 'fall.lead.2', 'fall.lead.3', 'note.lead', 'name.lead']) expect(isTextKey(k), k).toBe(true);
  });
});

describe('what stands behind something', () => {
  it('hears it when a sofa or a seesaw throws him on: a cone catches that hiccup, as the way-finder reckons', () => {
    for (const id of ['sofa', 'seesaw'] as const) {
      const g = emptyStreet(1070), b = g.run.body, q = put(g, id, b.x + 7); g.run.touched = true; calm(g); const bot = createBot(g, PERFECT, 3);
      const cone = put(g, 'cone', q.x + 40); let caught = false; // brought near when he is thrown
      while (!g.run.fallen && g.run.body.x < q.x + 25 && !caught) { bot.play(); if (g.run.ride && g.run.ride.t > SOFA.carry - 0.05 || id === 'seesaw' && b.vy < 0 && b.y < 1.5 && b.x > q.x - 0.5) { cone.x = b.x + BODY.half + 2.5; cone.away = false; } g.step(); caught = g.drainEvents().some(e => e.type === 'bounce') && cone.caught !== undefined || caught; }
      expect(caught, id).toBe(true);
    }
  });
  it('finds a place: a pram with its bin, and a flower bed with its bin, stand on the street for whoever knows them', () => {
    const pairs = { pram: 0, flowers: 0 };
    for (let seed = 1; seed <= 60 && !(pairs.pram && pairs.flowers); seed++) { const street = createStreet(seed, { later: true, rows: true, known: ['pram', 'flowers'] }); for (let x = 850; x < 1500; x = street.at(x).door) { const { things } = street.at(x); things.forEach((t, i) => { const next = things[i + 1]; if ((t.id === 'pram' || t.id === 'flowers') && next?.id === 'bin' && (next.x - t.x - t.w) / street.speed(t.x) < 0.55) pairs[t.id]++; }); } }
    expect(pairs.pram).toBeGreaterThan(0); expect(pairs.flowers).toBeGreaterThan(0);
  });
});
