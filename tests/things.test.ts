import { describe, expect, it } from 'vitest';
import type { ObstacleId } from '../src/contract';
import type { Game } from '../src/core/game';
import { releaseWindow, shortestHold, timeToDecide, underTime } from '../src/core/gaps';
import { airTime, hicHeight, ownEvery, walkSpeed } from '../src/core/physics';
import { sizeOf } from '../src/core/sizes';
import { hangs } from '../src/core/things';
import { HARMLESS, OWN_RULE, ROOM } from '../src/core/tuning';
import { BIKES, BODY, GAP, HAT, HIC, COMING, LEAN, NEAR, PACE, SIZE, TRICK, WASHING_KERB } from '../src/core/tuning';
import { emptyStreet, hold, pass, put, until } from './play';

const FAST = (PACE.slow + PACE.gain) * (1 + LEAN.part), SLOW = walkSpeed(TRICK.first.lean) * (1 - LEAN.part);
const from: Record<ObstacleId, number> = { kerb: 0, bin: 0, lamp: 0, washing: 60, bikes: 60, hammock: 60, undrawn: 170, cone: 170, barrier: 170, crossout: 280, ducks: 390, jogger: 390, cat: 570, sprinkler: 680, skateboard: 780, pigeons: 880, dog: 980, mattress: 800, football: 820, puddle: 840, cyclist: 870, yawn: 900, hose: 920, parrot: 950, cement: 970, newspaper: 1000, squeak: 1320, mower: 1350, letterbox: 1380, leaves: 1410, kite: 1440, cure: 1470, gate: 1060, pram: 1090, trolley: 1110, crossing: 1140, seesaw: 1180, flowers: 1200, watchman: 1290, sofa: 1230, lead: 1300, alarm: 1590, beachball: 1650, boom: 1620, trampoline: 1560, balloons: 1750, underpass: 1520, bags: 1680, scaffold: 1720, duckling: 1770, photo: 1892, geese: 1925, bucket: 1800, scooters: 2020, blower: 1830, stairs: 1862, garage: 2220, drone: 2470, bus: 2420, otherhik: 2320, paperboy: 2070, steam: 2120, swing: 2170, gnomes: 2270, fog: 2370, statue: 5120, lampsabed: 5270, moon: 5420, hand: 5620, everything: 6020, preben: 6270, desk: 6520, eraser: 6770, joggerwalks: 5820, house: 7020, scarecrow: 4870, musician: 4470, owl: 4670, cold: 4770, zebra: 4270, gum: 4570, queue: 4970, neon: 4370, marathon: 4020, arcade: 4170, walkway: 2960, carpet: 2660, plank: 2760, bubble: 2510, band: 2560, fountain: 2860, castle: 2610, feather: 2710, revolving: 2810, springs: 2910, snail: 3300, sweeper: 3150, moles: 3500, drawbridge: 3300, crystal: 3100, torch: 3300, yesterday: 3300, wedding: 3300, followers: 3800, icecream: 3870, wind: 3660, skates: 3940, drum: 3590, roofs: 3730, film: 4010 }; // not 550: a door stands at 560
const sizes = (Object.keys(SIZE) as ObstacleId[]).filter(id => !hangs(SIZE[id]) && id !== 'bikes' && !HARMLESS.includes(id) && !(id in ROOM) && !OWN_RULE.includes(id)); // what never ends a walk has tests of its own (further.test.ts)

describe('release windows in section 6', () => {
  it.each(sizes)('%s has 0.16 s or more at its slowest and its fastest', id => {
    for (const v of [Math.min(walkSpeed(from[id]), SLOW), FAST]) {
      let best = 0; for (let t = HIC.tap; t <= HIC.full; t += 0.01) best = Math.max(best, releaseWindow(id, SIZE[id], t, v));
      expect(best).toBeGreaterThan(0.16);
      expect(shortestHold(id, SIZE[id], v)).toBeLessThan(HIC.full);
    }
  });
  it('the same for bins that lie down and for wide missing pavement', () => {
    for (const [id, size] of [['bin', sizeOf('bin', { night: 2, place: 1 })], ['undrawn', sizeOf('undrawn', { night: 1, place: 4 })]] as const) expect(releaseWindow(id, size, HIC.full, SLOW)).toBeGreaterThan(GAP.window);
  });
  it.each(['lamp', 'hammock'] as const)('%s can be passed in one breath', id => {
    expect(underTime(SIZE[id], walkSpeed(from[id]))).toBeLessThan(HIC.limit - 0.4);
  });
});

/** Puts one thing `seconds` ahead, holds from `press` to `release` seconds before (or after) his front edge is there. */
function meet(id: ObstacleId, dist: number, press: number, letGo: number): Game {
  const g = emptyStreet(dist), v = g.run.street.speed(dist), closing = id === 'jogger' ? v + 1 : v, lead = 1.6;
  const q = put(g, id, g.run.body.x + BODY.half + lead * closing);
  if (id === 'jogger') q.running = true;
  if (id === 'washing') put(g, 'kerb', q.x + WASHING_KERB);
  pass(g, lead - press); g.press(); pass(g, press - letGo); g.release();
  pass(g, letGo + 1.6);
  return g;
}
describe.each([['slow', 0], ['fast', 1020]] as const)('every thing can be beaten, %s', (_, extra) => {
  const at = (id: ObstacleId): number => Math.max(5, from[id] + 6) + extra;
  it.each(sizes)('%s: over it, and not without a hic', id => {
    const dist = at(id), v = walkSpeed(dist) + (id === 'jogger' ? 1 : 0), hop = id === 'cone' ? 0.45 : 0.85, mid = (SIZE[id].w + (id === 'undrawn' ? 0 : 0.5)) / v / 2;
    const take = airTime(hicHeight(hop)) / 2 - mid - (id === 'undrawn' ? BODY.half / v : 0);
    expect(meet(id, dist, take + hop, take).run.fallen).toBeUndefined();
    const still = emptyStreet(dist); put(still, id, still.run.body.x + 3); const events = pass(still, 1.3);
    if (id === 'kerb') { expect(events.some(e => e.type === 'stumble')).toBe(true); expect(still.run.fallen).toBeUndefined(); } // trouble, never the end
    else expect(still.run.fallen?.by).toBe(id);
  });
  it('lamp: under it with bent knees, not upright', () => {
    const dist = at('lamp'), need = underTime(SIZE.lamp, walkSpeed(dist));
    expect(meet('lamp', dist, 0.2, -need).run.fallen).toBeUndefined();
    const g = emptyStreet(dist); put(g, 'lamp', g.run.body.x + 3); pass(g, 1.3);
    expect(g.run.fallen).toMatchObject({ by: 'lamp', kind: 'bonk' });
  });
  it('washing: a small hic takes the kerb, a big one takes the trousers', () => {
    const dist = at('washing'), kerb = WASHING_KERB / walkSpeed(dist);
    expect(meet('washing', dist, 0.12 - kerb + 0.1, 0.1 - kerb).run.fallen).toBeUndefined();
    expect(meet('washing', dist, 0.8 - kerb, 0.1 - kerb).run.fallen).toMatchObject({ by: 'washing', kind: 'bonk' });
  });
  it('bicycles: a hic close by tips them, quiet does not', () => {
    const dist = at('bikes');
    expect(meet('bikes', dist, 0.7, 0.5).run.fallen).toBeUndefined();
    const g = emptyStreet(dist); put(g, 'bikes', g.run.body.x + 3); pass(g, 1.3);
    expect(g.run.fallen?.by).toBe('bikes');
  });
  it('Preben: walking is fine, holding is fine, a hic wakes him', () => {
    const dist = at('hammock');
    const walk = emptyStreet(dist); put(walk, 'hammock', walk.run.body.x + 1); pass(walk, 1.5);
    expect(walk.run.fallen).toBeUndefined();
    const late = emptyStreet(dist), q = put(late, 'hammock', late.run.body.x + (ownEvery(dist) - 0.2) * walkSpeed(dist));
    pass(late, ownEvery(dist) - 0.3); late.press(); until(late, () => late.run.body.x - BODY.half > q.x + q.w + 0.05 || !!late.run.fallen); late.release(); pass(late, 1);
    expect(late.run.fallen).toBeUndefined();
    const hic = emptyStreet(dist); put(hic, 'hammock', hic.run.body.x + (ownEvery(dist) - 0.2) * walkSpeed(dist)); pass(hic, 3);
    expect(hic.run.fallen).toMatchObject({ by: 'hammock', kind: 'woken' });
  });
});

describe('details', () => {
  it('all six bicycles go down 0.08 s apart', () => {
    const g = emptyStreet(80); put(g, 'bikes', g.run.body.x + 4);
    const falls = [...hold(g, 0.1), ...pass(g, 0.7)].filter(e => e.type === 'bikeFall');
    expect(falls.map(e => e.type === 'bikeFall' && e.i)).toEqual([0, 1, 2, 3, 4, 5]);
    expect(g.view().obstacles[0]!.fallen).toHaveLength(BIKES.n);
  });
  it('a cone 4 m away does not catch it, one nearer does and shows its own x', () => {
    const g = emptyStreet(180), far = put(g, 'cone', g.run.body.x + BODY.half + 6), near = put(g, 'cone', g.run.body.x + BODY.half + 3.9);
    hold(g, 0.1); pass(g, 0.1);
    expect(far.caught).toBeUndefined(); expect(near.caught).toBeGreaterThan(0);
    expect(g.view().marks.some(m => m.kind === 'coneX' && Math.abs(m.x - near.x - 0.25) < 0.01)).toBe(true);
    pass(g, 0.75); expect(near.y).toBeGreaterThan(1.5);
  });
  it('only the hat: it flies off, and he walks on', () => {
    const g = emptyStreet(80), q = put(g, 'hammock', g.run.body.x + 1);
    q.lo = BODY.stand + HAT.tall / 2;
    expect(pass(g, 0.5).filter(e => e.type === 'hat')).toHaveLength(1);
    expect(g.run.fallen).toBeUndefined(); expect(g.view().hik.hatOff).toBeGreaterThan(0);
  });
  it('a lamp bends down between 4.2 and 3 m', () => {
    const g = emptyStreet(10), q = put(g, 'lamp', g.run.body.x + 8);
    until(g, () => q.act > 0); expect(q.x - g.run.body.x - BODY.half).toBeCloseTo(4.2, 1);
    until(g, () => q.act === 1); expect(q.x - g.run.body.x - BODY.half).toBeCloseTo(3, 1);
  });
  it('the jogger comes towards him and says good morning', () => {
    const g = emptyStreet(400), q = put(g, 'jogger', g.run.body.x + 6), x = q.x;
    const events = pass(g, 0.9);
    expect(q.x).toBeCloseTo(x - 0.9, 1); expect(events.some(e => e.type === 'joggerHi')).toBe(true);
  });
  it('a near miss is measured in centimetres and written for a moment; a lamp is always near and does not count', () => {
    const g = emptyStreet(10), q = put(g, 'cone', g.run.body.x + 1.55);
    hold(g, 0.3); // just over it
    const near = until(g, () => q.passed).find(e => e.type === 'near');
    expect(g.run.fallen).toBeUndefined();
    expect(near).toMatchObject({ x: q.x + q.w / 2, cm: Math.round(q.nearest * 100) }); expect(q.nearest).toBeLessThan(NEAR.within);
    expect(g.view().nears).toMatchObject([{ y: 0.7, cm: Math.round(q.nearest * 100) }]);
    pass(g, NEAR.shows + 0.1); expect(g.view().nears).toHaveLength(0);
    const h = emptyStreet(10), lamp = put(h, 'lamp', h.run.body.x + 1); lamp.act = 1; h.press();
    expect(until(h, () => lamp.passed).some(e => e.type === 'near')).toBe(false);
  });
});

describe('the second night', () => {
  it('a bin that hears a hic sits up within half a second, one that is far away sleeps on', () => {
    const g = emptyStreet(515), near = put(g, 'bin', g.run.body.x + BODY.half + 2.8), far = put(g, 'bin', g.run.body.x + BODY.half + 4);
    near.asleep = far.asleep = true;
    hold(g, 0.1); pass(g, 0.25);
    expect(near.hi).toBeCloseTo(0.85, 1); expect(far.hi).toBe(0.7);
    const seen = g.view().obstacles.find(o => o.key === near.key)!; expect(seen.hi).toBe(near.hi); expect(seen.act).toBeCloseTo(0.5, 1);
    pass(g, 0.2); expect(near.hi).toBeGreaterThan(0.95);
  });
  it("the jogger's good morning brings on a hiccup one second after he lands, with an x", () => {
    const jump = (startles: boolean): number => {
      const g = emptyStreet(900), v = g.run.street.speed(900), q = put(g, 'jogger', g.run.body.x + BODY.half + 1.1 * (v + 1));
      q.running = true; q.startles = startles;
      pass(g, 0.05); hold(g, 0.75); until(g, () => !g.run.body.flying); expect(g.run.fallen).toBeUndefined();
      const x = g.view().marks.find(m => m.kind === 'x')?.x, from = g.run.t;
      until(g, () => g.run.body.flying); if (startles) expect(x).toBeCloseTo(g.run.body.x, 5);
      return g.run.t - from;
    };
    expect(jump(true)).toBeCloseTo(1, 1); expect(jump(false)).toBeCloseTo(2, 1);
  });
  it('things that need an early touch are announced before they can be seen, and leave time to decide', () => {
    const g = emptyStreet(900), q = put(g, 'crossout', g.run.body.x + 8);
    until(g, () => !!g.view().coming?.length); const { camX, streetW } = g.view();
    expect(g.view().coming).toMatchObject([{ id: 'crossout' }]); expect((q.x - camX - streetW) / g.run.street.speed(900)).toBeCloseTo(COMING.notice.crossout!, 1);
    for (const id of Object.keys(COMING.notice) as ObstacleId[]) for (const x of [180, 300, 480, 900, 1500]) expect(timeToDecide(id, SIZE[id], x, walkSpeed(x)), `${id} at ${x} m`).toBeGreaterThan(COMING.least);
  });
});
