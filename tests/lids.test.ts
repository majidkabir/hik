// Wave 1 of docs/FUN.md: lids, rows, the big one, hats, startled lamps, kerbs, and a street that is never the same twice.
import { describe, expect, it } from 'vitest';
import type { GameEvent, ObstacleId } from '../src/contract';
import type { Game } from '../src/core/game';
import { createGame } from '../src/core/game';
import type { Live } from '../src/core/live';
import { createProgress } from '../src/core/run';
import { airTime, hicHeight, spotAt } from '../src/core/physics';
import { createStreet } from '../src/core/street';
import { Pace } from '../src/core/pace';
import { meet, past, startFoothold, type Foothold } from '../src/core/way';
import { BODY, HATS, HIC, LATER, LID, NIGHT, ROW, SIZE, STARTLE, STEP } from '../src/core/tuning';
import { emptyStreet, hics, hold, pass, put, until } from './play';

/** Puts a thing where a hop of so many metres comes down on the middle of it, and hops. */
function onto(g: Game, id: ObstacleId, height = SIZE[id].hi + 0.3): Live {
  const b = g.run.body, seconds = HIC.tap + (HIC.full - HIC.tap) * (height - HIC.low) / (HIC.high - HIC.low), v = g.run.street.speed(b.x);
  const up = airTime(height) / 2 + airTime(height - SIZE[id].hi) / 2, q = put(g, id, b.x + v * (seconds + up) - SIZE[id].w / 2);
  hold(g, seconds);
  return q;
}
const bounces = (events: GameEvent[]) => events.filter(e => e.type === 'bounce');
/** Until his feet are on something: a lid, or the pavement. */
const comesDown = (g: Game): GameEvent[] => until(g, () => g.run.chain > 0 || !g.run.body.flying || !!g.run.fallen, 4);

describe('a lid', () => {
  it.each(['bin', 'barrier', 'cone'] as const)('of a %s throws him on in the very step he touches it', id => {
    const g = emptyStreet(100), q = onto(g, id), events = comesDown(g);
    expect(events.filter(e => e.type === 'bounce')).toEqual([{ type: 'bounce', id, n: 1, power: 0 }]);
    expect(hics(events).at(-1)).toMatchObject({ how: 'let', power: 0 });
    expect(g.run.body).toMatchObject({ flying: true, y: SIZE[id].hi }); expect(g.run.body.vy).toBeGreaterThan(0);
    let top = 0; until(g, () => { top = Math.max(top, g.run.body.y); return !g.run.body.flying; });
    expect(top).toBeCloseTo(SIZE[id].hi + LID.plain, 1); expect(q.harmless).toBe(true); expect(g.run.fallen).toBeUndefined();
  });
  it.each(['ducks', 'jogger', 'crossout'] as const)('%s has none', id => {
    const g = emptyStreet(500), q = onto(g, id), left = g.run.body.airFor - g.run.body.airT;
    if (id === 'jogger') q.x += left * 0.7; // she comes towards him
    if (id === 'ducks') q.x += 0.6;
    expect(bounces(comesDown(g))).toHaveLength(0); if (id === 'ducks') expect(g.run.fallen?.by).toBe(id); else expect(g.run.nearly?.id).toBe(id === 'jogger' ? 'waltz' : 'belly'); // what happens instead is in nearly.test.ts
  });
  it('but BIN is a bin, also from above', () => { const g = emptyStreet(100), q = onto(g, 'bin'); q.word = true; expect(bounces(comesDown(g))).toHaveLength(1); expect(g.run.fallen).toBeUndefined(); });
  it('a toe on the edge counts, a shin does not', () => {
    for (const [below, ok] of [[0.2, true], [0.6, false]] as const) {
      const g = emptyStreet(100), b = g.run.body, h = 1.3, t = airTime(h) / 2 + airTime(h - SIZE.bin.hi + below) / 2; // his front edge is there when he is this far below the lid
      put(g, 'bin', b.x + BODY.half + g.run.street.speed(b.x) * (0.1 + 0.8 * (h - 0.8) / 1.8 + t)); hold(g, 0.1 + 0.8 * (h - 0.8) / 1.8);
      comesDown(g); expect(!g.run.fallen).toBe(ok);
    }
  });
  it('is the ground for a hic that was let go in the air', () => {
    const g = emptyStreet(100); onto(g, 'bin'); hold(g, 0.3);
    const events = comesDown(g); expect(events.find(e => e.type === 'bounce')).toMatchObject({ power: expect.closeTo(0.25, 1) });
    let top = 0; until(g, () => { top = Math.max(top, g.run.body.y); return !g.run.body.flying; }); expect(top).toBeCloseTo(1 + hicHeight(0.3), 1);
  });
  it('with a finger down he only bobs, holds on, and nobody hears it', () => {
    const g = emptyStreet(180); onto(g, 'bin'); g.press(); const cone = put(g, 'cone', g.run.body.x + 5), events = comesDown(g);
    expect(bounces(events)).toHaveLength(1); expect(hics(events)).toHaveLength(0); expect(g.run.body.holding).toBe(true); expect(cone.caught).toBeUndefined();
    let top = 0; until(g, () => { top = Math.max(top, g.run.body.y); return !g.run.body.flying; }); expect(top).toBeCloseTo(1 + LID.held, 1);
  });
  it('is heard like any other hic, if it is his own doing', () => {
    const g = emptyStreet(180); onto(g, 'bin'); hold(g, 0.3); const events: GameEvent[] = []; const cone = put(g, 'cone', g.run.body.x + 4.4);
    events.push(...comesDown(g)); expect(events).toContainEqual({ type: 'coneCaught' }); expect(cone.caught).toBeDefined();
  });
  it('but what a lid throws out of him sends up no cone just where he comes down', () => {
    const g = emptyStreet(180); onto(g, 'bin'); const cone = put(g, 'cone', g.run.body.x + 6); comesDown(g); expect(cone.caught).toBeUndefined();
  });
  it('his clock starts on the pavement', () => {
    const g = emptyStreet(100); onto(g, 'bin'); comesDown(g); until(g, () => !g.run.body.flying);
    const from = g.run.t; until(g, () => g.run.body.flying); expect(g.run.t - from).toBeCloseTo(2.48, 1);
  });
});

describe('without the pavement', () => {
  /** Bins one throw apart, as a row is. */
  function row(g: Game, n: number, id: ObstacleId = 'bin'): Live[] {
    const beat = airTime(LID.plain), first = onto(g, id), out = [first]; let { x } = first;
    for (let i = 1; i < n; i++) { for (let t = 0; t < beat - STEP / 2; t += STEP) x += g.run.street.speed(x) * STEP; out.push(put(g, id, x)); }
    for (const q of out) q.row = true;
    return out;
  }
  it('counts, writes the number on every lid, and says so when he lands', () => {
    const g = emptyStreet(100); row(g, 3);
    const events = until(g, () => !g.run.body.flying || !!g.run.fallen, 5);
    expect(events.flatMap(e => (e.type === 'bounce' ? [e.n] : []))).toEqual([1, 2, 3]); expect(events).toContainEqual({ type: 'pavement', n: 3 });
    expect(g.view().lids!.map(l => l.n)).toEqual([2, 3]); expect(g.view().lids![1]).toMatchObject({ y: 1 }); // the first is already gone
    expect(g.view().texts.find(t => t.key === 'noPavement')).toMatchObject({ style: 'note', vars: { n: 3 } });
    expect(g.progress).toMatchObject({ chain: 3, lids: 3 });
  });
  it('one lid is nothing to talk about', () => {
    const g = emptyStreet(100); onto(g, 'bin'); const events = [...comesDown(g), ...until(g, () => !g.run.body.flying)];
    expect(events.some(e => e.type === 'pavement')).toBe(false); expect(g.view().texts.some(t => t.key === 'noPavement')).toBe(false);
  });
  it('four cones in a row stand to attention, and three of them come along', () => {
    const g = emptyStreet(200), cones = row(g, 4, 'cone'), events = until(g, () => !g.run.body.flying || !!g.run.fallen, 5);
    expect(g.run.fallen).toBeUndefined(); expect(events.flatMap(e => (e.type === 'hatOn' ? [e.n] : []))).toEqual([1, 2, 3]);
    expect(events.some(e => e.type === 'coneCaught')).toBe(false); expect(cones.map(q => q.gone)).toEqual([true, true, true, false]);
    expect(g.view().hik.hats).toBe(HATS);
  });
  it('is on the street only for somebody who has found out about lids, once in a stretch, never before 60 m, in a trick or in bed', () => {
    let rows = 0;
    for (let seed = 1; seed <= 15; seed++) {
      const plain = createStreet(seed, { later: true }), s = createStreet(seed, { later: true, rows: true });
      for (let x = 0; x < 600; x = s.at(x).door) {
        const inRow = s.at(x).things.filter(t => t.row), ids = new Set(inRow.map(t => t.id));
        if (!inRow.length) continue;
        rows++; expect(ids.size).toBe(1); expect(s.at(x).night).toBe(1); expect(inRow[0]!.x).toBeGreaterThan(ROW.from);
        expect(ids.has('cone')).toBe(s.at(x).place === 3); expect(inRow.length).toBeGreaterThanOrEqual(3); expect(inRow.length).toBeLessThanOrEqual(5);
        for (const z of s.at(x).zones) for (const t of inRow) expect(t.x > z.to || t.x + t.w < z.from).toBe(true);
      }
      for (let x = 0; x < 600; x = plain.at(x).door) expect(plain.at(x).things.some(t => t.row)).toBe(false);
    }
    expect(rows).toBeGreaterThan(8);
  });
});

describe('the big one', () => {
  it('at 1.15 s he goes completely still, and lets go of the biggest hic there is', () => {
    const g = emptyStreet(100); g.press(); let events = pass(g, HIC.bigFrom - 0.02);
    expect(events.some(e => e.type === 'big')).toBe(false); expect(g.view().hik.big).toBeUndefined();
    events = pass(g, 0.05); expect(events.filter(e => e.type === 'big')).toHaveLength(1);
    expect(g.view().hik.big).toBe(true); expect(g.view().marks.find(m => m.kind === 'o')).toMatchObject({ big: true });
    g.release(); expect(hics(g.drainEvents())).toMatchObject([{ power: 1, big: true }]);
    const from = g.run.t; let top = 0; until(g, () => { top = Math.max(top, g.run.body.y); return !g.run.body.flying; });
    expect(top).toBeCloseTo(3.4, 1); expect(g.run.t - from).toBeCloseTo(1.06, 1);
  });
  it('comes with nerve on the ground, never from holding in the air', () => {
    const g = emptyStreet(100); hold(g, 0.9); g.press(); until(g, () => !g.run.body.flying); expect(g.run.body.hold).toBeLessThanOrEqual(HIC.full + STEP);
    expect(pass(g, 0.2).some(e => e.type === 'big')).toBe(false); expect(pass(g, 0.1).some(e => e.type === 'big')).toBe(true);
  });
  it('does not take him over anything that hangs', () => { expect(Math.min(SIZE.lamp.hi, SIZE.hammock.hi, SIZE.washing.hi)).toBeGreaterThan(HIC.big); });
});

describe('hats', () => {
  const wearing = (n: number, dist = 100): Game => { const g = emptyStreet(dist); g.run.hats = n; return g; };
  it('a cone he comes down on comes along, on top', () => {
    const g = emptyStreet(200), q = onto(g, 'cone'), events = comesDown(g);
    expect(events).toContainEqual({ type: 'hatOn', n: 1 }); expect(q.gone).toBe(true); expect(g.view().hik.hats).toBe(1); expect(g.view().obstacles[0]!.gone).toBe(true);
  });
  it('a bonk takes the top one instead of him', () => {
    const g = wearing(2), q = put(g, 'lamp', g.run.body.x + 2), events = pass(g, 1.2);
    expect(events.filter(e => e.type === 'hatLost')).toEqual([{ type: 'hatLost', left: 1 }]); expect(q.harmless).toBe(true); expect(g.run.fallen).toBeUndefined();
  });
  it('before the sandwich does', () => { const g = wearing(1); g.run.sandwich = true; put(g, 'lamp', g.run.body.x + 2); pass(g, 1.2); expect([g.run.hats, g.run.sandwich, g.run.fallen]).toEqual([0, true, undefined]); });
  it.each(['bin', 'undrawn', 'hammock'] as const)('but not for %s', id => {
    const g = wearing(3), q = put(g, id, g.run.body.x + 1); if (id === 'hammock') hold(g, 0.1); pass(g, 1);
    expect(g.run.fallen?.by).toBe(q.id); expect(g.run.hats).toBe(3);
  });
  it('they stay on through a door', () => { const g = wearing(2, 45); until(g, () => !!g.run.visit?.landed, 9); expect(g.run.hats).toBe(2); });
});

describe('a startled lamp post', () => {
  it('stands up straight when he shouts, and is not in the way until he has gone', () => {
    for (const ahead of [1.5, 3, 4.1]) {
      const g = emptyStreet(20), q = put(g, 'lamp', g.run.body.x + ahead + 1.52), events = hold(g, 0.5); // 0.5 s is 1.5 m
      expect(events.filter(e => e.type === 'startle')).toHaveLength(1); expect(g.view().obstacles[0]).toMatchObject({ startled: expect.any(Number), lo: 2.6 });
      until(g, () => q.passed, 5); expect(g.run.fallen).toBeUndefined();
    }
  });
  it('does not mind a small one, or one further away', () => {
    for (const [seconds, ahead] of [[0.4, 2], [0.8, STARTLE.hears + 0.3]] as const) { const g = emptyStreet(20), v = g.run.street.speed(20); put(g, 'lamp', g.run.body.x + BODY.half + ahead + seconds * v); expect(hold(g, seconds).some(e => e.type === 'startle')).toBe(false); }
  });
  it('makes the o whole at the moment the hold is long enough', () => {
    const g = emptyStreet(20); put(g, 'lamp', g.run.body.x + 2.9); g.press(); const at = (): boolean => !!g.view().marks.find(m => m.kind === 'o')!.bump;
    pass(g, 0.45); expect(at()).toBe(true); pass(g, 0.06); expect(at()).toBe(false);
    g.release(); pass(g, 1); expect(g.run.fallen).toBeUndefined();
  });
});

describe('x and o on lids', () => {
  it('the o lies on the lid, exactly where he comes down', () => {
    const g = emptyStreet(100), v = g.run.street.speed(100), q = put(g, 'bin', g.run.body.x + v * 0.95); g.press(); pass(g, 0.33);
    const o = g.view().marks.find(m => m.kind === 'o')!; expect(o.y).toBe(1); expect(o.x).toBeGreaterThan(q.x - BODY.half);
    g.release(); const events = comesDown(g); expect(bounces(events)).toHaveLength(1); expect(g.run.body.x).toBeCloseTo(o.x, 5);
  });
  it('the x is on the lid that will throw him', () => {
    const g = emptyStreet(100); onto(g, 'bin'); const x = g.view().marks.find(m => m.kind === 'x')!; expect(x.y).toBe(1);
    comesDown(g); expect(g.run.body.x).toBeCloseTo(x.x, 5);
  });
  it('and so with a cone that will be in the air by then, and a bin that will have sat up', () => {
    for (const id of ['cone', 'bin'] as const) for (let far = 1; far < 3; far += 0.07) {
      const g = emptyStreet(640), q = put(g, id, g.run.body.x + 2.2 + far); if (id === 'bin') { q.asleep = true; q.w = 1.1; q.hi = q.lies = 0.7; }
      g.press(); pass(g, 0.4); const o = g.view().marks.find(m => m.kind === 'o')!; g.release(); comesDown(g);
      if (g.run.fallen) continue; // about what he walks into it says nothing
      expect(g.run.body.x).toBeCloseTo(o.x, 5); expect(o.y !== undefined).toBe(g.run.chain > 0);
    }
  });
});

describe('a kerb', () => {
  const trip = (): Game => { const g = emptyStreet(230); put(g, 'kerb', g.run.body.x + 1); until(g, () => g.run.stumble > 0); return g; };
  it('is trouble and not the end: he stumbles, and his own hic comes a second later, with its x', () => {
    const g = trip(), from = g.run.t; pass(g, STEP); const x = g.view().marks.find(m => m.kind === 'x')!.x;
    until(g, () => g.run.body.flying); expect(g.run.t - from).toBeCloseTo(1, 1); expect(g.run.body.x).toBeCloseTo(x, 5); expect(g.run.fallen).toBeUndefined();
  });
  it('the x knows about a kerb that is still to come', () => {
    const g = emptyStreet(100); pass(g, 1.4); put(g, 'kerb', g.run.body.x + BODY.half + 0.3); const first = g.view().marks.find(m => m.kind === 'x')?.x;
    until(g, () => g.run.body.flying); if (first !== undefined) expect(g.run.body.x).toBeCloseTo(first, 5); else expect(g.run.body.x).toBeGreaterThan(103);
  });
  it('has its excuses for a fall just after it', () => { const g = trip(); put(g, 'bin', g.run.body.x + 1.2); until(g, () => !!g.run.fallen); expect(g.view().texts.some(t => t.key.startsWith('fall.kerb.'))).toBe(true); });
});

describe('never the same start', () => {
  const knows = (walks = LATER.goes) => ({ ...createProgress(), firstDone: true, walks });
  it('the places come in another order every go, from the third after the first door on; the app opens in Our street', () => {
    const start = (g: Game): number => g.run.place;
    const g = createGame({ seed: 8, save: knows() }); expect(start(g)).toBe(1); expect(g.view().doorAt).toBe(45);
    const places: number[] = []; for (let i = 0; i < 30; i++) { g.restart(); places.push(start(g)); }
    expect(new Set(places).size).toBe(5); for (let i = 1; i < 30; i++) expect(places[i]).not.toBe(places[i - 1]);
    const young = createGame({ seed: 8, save: knows(1) }); for (let i = 0; i < 9; i++) { young.restart(); expect(start(young)).toBe(1); expect(young.run.street.at(0).door).toBe(60); }
  });
  it('while he sits there it is known where the next go begins, so that it can be drawn', () => {
    const g = createGame({ seed: 8, save: knows() });
    for (let i = 0; i < 4; i++) { g.restart(); expect(g.view().after).toBeUndefined(); put(g, 'bin', g.run.body.x + 2.5); until(g, () => !!g.run.fallen); const { place } = g.view().after!; g.restart(); expect(g.run.place).toBe(place); }
  });
  it('counts a go when it ends', () => { const save = knows(0), g = createGame({ seed: 3, save, dist: 30 }); until(g, () => !!g.run.fallen, 90); expect(save.walks).toBe(1); });
  it('all five in a night, each night drawn again, and none after itself', () => {
    for (let seed = 1; seed < 30; seed++) {
      const s = createStreet(seed, { later: true, notFirst: [2, 3] }), all = [0, 1, 2].map(n => [0, 45, 140, 245, 350].map(x => s.spot(n * NIGHT + x).place));
      expect([2, 3]).not.toContain(all[0]![0]); expect([2, 3]).not.toContain(all[0]![1]); for (const n of all) expect([...n].sort()).toEqual([1, 2, 3, 4, 5]);
      expect(all[0]![4]).not.toBe(all[1]![0]); expect(all[1]![4]).not.toBe(all[2]![0]);
    }
    expect(spotAt(60)).toMatchObject({ place: 2, door: 170 });
  });
  it('the first stretch is easy, wherever it is', () => {
    for (let seed = 1; seed <= 80; seed++) { const s = createStreet(seed, { later: true, again: true }).at(0); expect(s.zones).toEqual([]); for (const t of s.things) expect(LATER.notYet).not.toContain(t.id); expect(s.things.length).toBeGreaterThan(2); }
  });
  it('"Night 2" is written when the night changes', () => {
    const g = createGame({ seed: 4, dist: 480, later: true }); until(g, () => { g.run.safe = 1; return g.run.body.x > 516; }, 60);
    expect(g.view().texts.filter(t => t.key === 'night').map(t => t.vars)).toEqual([{ n: 2 }]);
  });
  it('while he is slow the ducks bring only two of the children', () => {
    const w = { slow: new Set<number>(), fast: new Set<number>() };
    for (let seed = 1; seed <= 60; seed++) { const s = createStreet(seed, { later: true }); for (let x = 0; x < 900; x = s.at(x).door) for (const t of s.at(x).things) if (t.id === 'ducks') w[t.x < 500 ? 'slow' : 'fast'].add(t.w); }
    expect([...w.slow]).toEqual([1.2]); expect(w.fast).toContain(2); // 1.2 m: as long as the three of them are drawn (src/art/things.ts), and no longer
  });
});

describe('the jogger who used to be unfair', () => {
  it('is met when the solver says, also when she is already on her way', () => {
    for (const wait of [0, 0.5, 1]) {
      const g = emptyStreet(400), q = put(g, 'jogger', g.run.body.x + 8.7); pass(g, wait);
      const { from } = meet(new Pace(g.run.body.x, g.run.street.speed), q), t = g.run.t; until(g, () => !!g.run.fallen);
      expect(g.run.t - t).toBeCloseTo(from, 1);
    }
  });
  it('brings on the next hic also when he flies over her and something else in one go', () => {
    const g = emptyStreet(900), pace = new Pace(g.run.body.x, g.run.street.speed), jogger = meet(pace, { ...put(g, 'jogger', g.run.body.x + 9), startles: true });
    const hop = { t: jogger.from - 0.3, hold: 0.9, height: HIC.high }, start = startFoothold(0), over: Foothold = { land: hop.t + airTime(HIC.high), hop, press: hop.t - 0.9, own: false, hics: [hop.t], before: start };
    expect(past(pace, [jogger], over, 0.02)[0]!.ownAt).toBeCloseTo(over.land + HIC.afterEvery, 5);
  });
});
