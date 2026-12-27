// Section 18: a clear mistake ends the walk, a near one is a gag that he survives.
import { describe, expect, it } from 'vitest';
import type { GameEvent, ObstacleId } from '../src/contract';
import { createStagehand } from '../src/app/stagehand';
import { load } from '../src/app/saves';
import { TEXT_KEYS } from '../src/content/strings';
import { createGame, type Game } from '../src/core/game';
import { NEARLY_IDS, noticeOf, WAYS } from '../src/core/nearly';
import type { Thing } from '../src/core/things';
import { hicHeight, upSpeed, walkSpeed } from '../src/core/physics';
import { createProgress } from '../src/core/run';
import { createStreet } from '../src/core/street';
import { BODY, CAMERA, HARMLESS, HIC, JOGGER, KINDER, NEARLY, SIZE, STEP, WORDED } from '../src/core/tuning';
import { emptyStreet, hics, hold, pass, put, until } from './play';

const nearlies = (events: GameEvent[]) => events.filter(e => e.type === 'nearly');
/** Hops with this hold so that his front edge meets the thing on the way up, his feet `y` metres up. */
function into(g: Game, id: ObstacleId, y: number, seconds = 0.6): GameEvent[] {
  const b = g.run.body, up = upSpeed(hicHeight(seconds)), rise = (up - Math.sqrt(up * up - 2 * HIC.gravity * y)) / HIC.gravity, v = g.run.street.speed(b.x);
  const q = put(g, id, b.x + v * (seconds + rise) + BODY.half + 0.02), events = hold(g, seconds);
  return [...events, ...until(g, () => !!g.run.fallen || q.passed || !!g.run.nearly)];
}
const falls = (g: Game): boolean => !!g.run.fallen;

describe('over the top on his stomach', () => {
  it.each(['barrier', 'crossout'] as const)('%s: from just under the top he comes over, from the shins he does not', id => {
    const high = emptyStreet(100), low = emptyStreet(100);
    expect(nearlies(into(high, id, SIZE[id].hi - 0.4))).toMatchObject([{ id: 'belly', by: id }]); expect(falls(high)).toBe(false);
    until(high, () => !high.run.body.nearly); expect(high.run.body.x).toBeGreaterThan(high.run.live[0]!.x + SIZE[id].w); expect(high.run.body.y).toBe(0);
    pass(high, 1); expect(falls(high)).toBe(false); expect(high.run.lids).toHaveLength(0);
    into(low, id, 0.5); expect(low.run.fallen?.by).toBe(id);
  });
  it('is no answer to walking into it', () => { const g = emptyStreet(100); put(g, 'barrier', g.run.body.x + 2); until(g, () => falls(g)); expect(g.run.fallen!.by).toBe('barrier'); });
  it('the pencil is exact about how much was missing, and that is no near miss', () => {
    const g = emptyStreet(100), events = into(g, 'barrier', 1.3); expect(g.run.nears).toMatchObject([{ cm: expect.any(Number) }]); expect(g.run.nears[0]!.cm).toBeLessThan(-20); expect(events.some(e => e.type === 'near')).toBe(false);
  });
  it('a hiccup that waited for his feet is knocked out of him; a finger that is down stays down', () => {
    const g = emptyStreet(100); into(g, 'barrier', 1.3); g.press(); g.release(); expect(g.run.body.waiting).toBeGreaterThan(0); // what he does up there counts as always
    const h = emptyStreet(100); into(h, 'barrier', 1.3); h.press(); until(h, () => !h.run.body.nearly); expect(h.run.body.holding).toBe(true); expect(hics(h.drainEvents())).toHaveLength(0);
  });
  it('the milk comes over too, and the sandwich is not touched', () => { const g = emptyStreet(100); g.run.carry = 'milk'; g.run.sandwich = true; into(g, 'barrier', 1.3); pass(g, 2); expect(g.run.carry).toBe('milk'); expect(g.run.sandwich).toBe(true); });
});

describe('the waltz', () => {
  /** She is there when he is in the air, or not. */
  function meetHer(g: Game, flying: boolean): GameEvent[] {
    const b = g.run.body, v = g.run.street.speed(b.x), t = 0.6 + 0.5;
    const q = put(g, 'jogger', b.x + v * t + BODY.half + JOGGER.speed * t); if (flying) hold(g, 0.6);
    return until(g, () => falls(g) || q.passed || !!g.run.nearly);
  }
  it('she catches him in the air, and puts him down behind her', () => {
    const g = emptyStreet(400), events = meetHer(g, true), [she] = g.run.live; expect(nearlies(events)).toMatchObject([{ id: 'waltz' }]);
    const x = she!.x; until(g, () => !g.run.body.nearly); expect(she!.x).toBeCloseTo(x, 1); expect(g.run.body.x).toBeGreaterThan(x + SIZE.jogger.w);
    pass(g, 0.4); expect(she!.x).toBeLessThan(x - 0.3); pass(g, 1); expect(falls(g)).toBe(false); // and she has somewhere to be
  });
  it('but whoever walks straight into her sits down', () => { const g = emptyStreet(400); meetHer(g, false); expect(g.run.fallen?.by).toBe('jogger'); });
  it('whoever comes behind her waits her turn, on the spot', () => {
    const g = emptyStreet(400), next = put(g, 'jogger', g.run.body.x + 8.4); meetHer(g, true); const x = next.x; pass(g, 0.5); expect(next.running).toBe(true); expect(next.x).toBe(x);
  });
  it('Preben sits up to look, and is asleep again', () => {
    const g = emptyStreet(400), p = put(g, 'hammock', g.run.body.x + 9); meetHer(g, true); pass(g, 1); expect(p.act).toBeGreaterThan(0.9); pass(g, 1.2); expect(p.act).toBeLessThan(0.5); expect(falls(g)).toBe(false);
  });
});

describe('nothing under his feet', () => {
  const walksOut = (g: Game) => { const q = put(g, 'undrawn', g.run.body.x + 3); until(g, () => !!g.run.body.over); return q; };
  it('a hiccup before he looks down saves him, whoever thought of it', () => {
    const g = emptyStreet(200); walksOut(g); pass(g, 0.2); g.press(); g.release(); const events = until(g, () => !!g.run.nearly || falls(g)); expect(nearlies(events)).toMatchObject([{ id: 'look' }]);
    pass(g, 1); expect(falls(g)).toBe(false);
  });
  it('else he goes, but first he looks down, and then at us', () => {
    const g = emptyStreet(200); walksOut(g); until(g, () => falls(g)); expect(g.run.fallen!.kind).toBe('out');
    pass(g, NEARLY.looks - 0.05); expect(g.run.body.y).toBe(0); expect(g.view().hitStop).toBe(0); pass(g, 0.4); expect(g.run.body.y).toBeLessThan(-0.5); expect(g.view().hitStop).toBeGreaterThan(0.2);
  });
  it('nobody can simply stroll across, from the first metre to the thousandth', () => {
    for (const at of [60, 300, 600, 1000]) { const g = emptyStreet(at); g.run.body.clock = -9; put(g, 'undrawn', g.run.body.x + 3).w = SIZE.undrawn.w; until(g, () => falls(g)); expect(g.run.fallen!.by).toBe('undrawn'); }
  });
  it('whoever is short by a step walks the rest without noticing', () => {
    const g = emptyStreet(200), b = g.run.body, q = put(g, 'undrawn', b.x + g.run.street.speed(b.x) * (0.1 + 0.516) - 0.9); hold(g, 0.1);
    until(g, () => b.x > q.x + q.w + 0.3); expect(falls(g)).toBe(false); expect(g.run.gags).toEqual(['look']);
  });
});

describe('the last duckling', () => {
  const comeDown = (g: Game, short: number): void => { // so many metres before the end of the row
    const b = g.run.body, v = g.run.street.speed, seconds = 0.9; let x = b.x; for (let t = 0; t < seconds + 2 * upSpeed(hicHeight(seconds)) / HIC.gravity; t += STEP) x += v(x) * STEP;
    put(g, 'ducks', x - BODY.half - SIZE.ducks.w + short); hold(g, seconds); until(g, () => falls(g) || !!g.run.nearly || !b.flying);
  };
  it('ducks when he comes down on the end of the row, and not when he comes down on their mother', () => {
    const g = emptyStreet(200); comeDown(g, 0.3); expect(g.run.nearly?.id).toBe('duckling'); pass(g, 2); expect(falls(g)).toBe(false);
    const h = emptyStreet(200); comeDown(h, 1.6); expect(h.run.fallen?.by).toBe('ducks');
  });
});

describe('in its ear', () => {
  const under = (g: Game, out: number): void => { const q = put(g, 'lamp', g.run.body.x + 3); until(g, () => g.run.body.x > q.x - 0.9); g.press(); until(g, () => g.run.body.x - BODY.half > q.x + q.w - out); g.release(); g.step(); };
  it('a hiccup when he is nearly past gives the lamp post a fright; in the middle of it he hits his head', () => {
    const g = emptyStreet(100); under(g, 0.3); expect(g.run.nearly?.id).toBe('ear'); pass(g, 1); expect(falls(g)).toBe(false);
    const h = emptyStreet(100); under(h, 0.8); pass(h, 0.4); expect(h.run.fallen?.by).toBe('lamp');
  });
  it('and it can see that his knees are bending', () => { const g = emptyStreet(100), q = put(g, 'lamp', g.run.body.x + 2); until(g, () => g.run.body.x + BODY.half > q.x - 0.05); g.press(); pass(g, 0.5); expect(falls(g)).toBe(false); });
});

describe('every one of them', () => {
  it.each(NEARLY_IDS)('%s: happens again and again on the test stage, never the same way twice running, and he goes on', id => {
    const g = createGame({ seed: 7, dist: 62 }), hand = createStagehand(g, id), ways: number[] = [];
    while (ways.length < 6 && g.run.body.x < 230) { hand.play(); g.step(); for (const e of g.drainEvents()) if (e.type === 'nearly') { expect(e.id).toBe(id); ways.push(e.way); } expect(g.run.fallen).toBeUndefined(); }
    expect(ways).toHaveLength(6); ways.forEach((w, i) => { expect(w).toBeLessThan(WAYS[id]); if (i) expect(w).not.toBe(ways[i - 1]); });
  });
  it('the first of a kind is written on the fridge, and has a word on the pavement; all of them are told', () => {
    const save = createProgress(), g = emptyStreet(100, { save }); into(g, 'barrier', 1.3); expect(save.nearly).toEqual(['belly']); expect(g.run.gags).toEqual(['belly']);
    until(g, () => !g.run.body.nearly); pass(g, 0.1); expect(g.run.texts.some(t => t.key.startsWith('phew.belly.'))).toBe(true);
    for (const id of NEARLY_IDS) { expect(TEXT_KEYS).toContain(`nearly.${id}`); for (let n = 1; n <= NEARLY.lines; n++) expect(TEXT_KEYS).toContain(`phew.${id}.${n}`); }
  });
  it('is one step like any other: x and o go on, and nothing else can happen to him', () => {
    const g = emptyStreet(100); into(g, 'barrier', 1.3); put(g, 'bin', g.run.body.x + 0.2); g.press(); expect(g.view().marks.some(m => m.kind === 'o')).toBe(true); until(g, () => !g.run.body.nearly); expect(falls(g)).toBe(true);
  });
  it('the street waits a moment, smoothly, and is back in its place soon', () => {
    const g = emptyStreet(100); let was = g.view().camX, most = 0, far = 0; into(g, 'barrier', 1.3);
    was = g.view().camX; pass(g, 3, () => { const v = g.view(), d = v.camX - was; was = v.camX; most = Math.max(most, Math.abs(d)); far = Math.max(far, (v.hik.x - v.camX) / v.streetW); });
    expect(most).toBeLessThan(0.075); expect(far).toBeCloseTo(CAMERA.hik + CAMERA.waits, 2); const v = g.view(); expect((v.hik.x - v.camX) / v.streetW).toBeCloseTo(CAMERA.hik, 3);
  });
  it('far from home the street puts up with less', () => { const g = emptyStreet(900); into(g, 'barrier', 1.2, 0.9); expect(g.run.fallen?.by).toBe('barrier'); });
  it('comes true for her', () => {
    const save = { ...createProgress(), firstDone: true, list: [['dance', 0], ['nothing', 0]] as ['dance' | 'nothing', number][] }, g = emptyStreet(175, { save }), hand = createStagehand(g, 'waltz');
    until(g, () => { hand.play(); return !!g.run.nearly; }); expect(save.wishes).toEqual(['dance']);
  });
});

describe('kinder', () => {
  const streets = (kinder: ObstacleId[], f: (id: ObstacleId, before: number, after: number, kinder: boolean) => void): void => {
    for (let seed = 1; seed <= 60; seed++) {
      const s = createStreet(seed, { later: true, rows: true, kinder }), all: Thing[] = []; for (let x = 0; x < 500; x = s.at(x).door) all.push(...s.at(x).things.map(t => (t.id === 'jogger' ? { ...t, x: t.x - JOGGER.startsAt / (walkSpeed(t.x) + JOGGER.speed) * JOGGER.speed } : t))); // where they meet
      all.forEach((t, i) => f(t.id, i ? (t.x - all[i - 1]!.x - all[i - 1]!.w) / s.speed(t.x) : 9, all[i + 1] ? (all[i + 1]!.x - t.x - t.w) / s.speed(t.x) : 9, !!t.kinder));
    }
  };
  it('the first of each hard thing stands alone, with room before and after it, and outside every sentence and trick', () => {
    const seen = new Set<ObstacleId>(); let n = 0;
    streets(KINDER.first, (id, before, after, kinder) => { if (!kinder) return; seen.add(id); n++; expect(Math.min(before, after), id).toBeGreaterThan(KINDER.room * 0.95); });
    expect([...seen].sort()).toEqual([...KINDER.first].sort()); expect(n).toBeGreaterThan(60);
    for (let seed = 1; seed <= 60; seed++) { const s = createStreet(seed, { later: true, rows: true, kinder: KINDER.first }), first = new Set<string>(); for (let x = 0; x < 500; x = s.at(x).door) for (const t of s.at(x).things) if (KINDER.first.includes(t.id) && !first.has(t.id) && !s.at(x).zones.some(z => z.ids.includes('dejaVu') && t.x >= z.from && t.x < z.to)) { first.add(t.id); expect(t.phrase, `${t.id}, seed ${seed}`).toBeUndefined(); expect(t.kinder, `${t.id}, seed ${seed} at ${t.x.toFixed(0)} m`).toBe(true); } }
  });
  it('stopped by the same thing twice running: the next one is, too; and it is announced sooner', () => {
    const save = { ...createProgress(), firstDone: true, walks: 9, met: [...KINDER.first] }, g = createGame({ seed: 2, save }); // not seed 3 any more: since 1.5 its street of washing has no bin that stands by itself before 900 m
    for (let i = 0; i < KINDER.twice; i++) { g.press(); g.release(); g.run.live = [put(g, 'bin', g.run.body.x + 1)]; g.run.body.flying = false; g.run.body.y = 0; g.run.mercy = 0; g.run.visit = undefined; until(g, () => g.over); g.restart(); }
    expect(save.memory.falls).toEqual({ by: 'bin', n: 2 });
    let bins = 0; for (let x = 0; x < 900; x = g.run.street.at(x).door) for (const t of g.run.street.at(x).things) if (t.id === 'bin' && t.kinder) bins++; expect(bins).toBe(1);
    expect(noticeOf({ id: 'barrier', kinder: true })).toBeGreaterThan(noticeOf({ id: 'barrier' })); expect(noticeOf({ id: 'bin' })).toBe(0);
    for (const id of Object.keys(SIZE)) if (id !== 'kerb' && !(HARMLESS as string[]).includes(id) && !(WORDED as string[]).includes(id)) expect(TEXT_KEYS).toContain(`twice.${id}`); // a kerb never ends a walk, and neither does a skateboard
  });
  it('she is heard before she is seen', () => {
    const g = emptyStreet(400), q = put(g, 'jogger', g.run.body.x + 12), events = until(g, () => !!q.called); expect(events.at(-1)).toEqual({ type: 'joggerHi' });
    const v = g.view(); expect(q.x - v.camX - v.streetW).toBeGreaterThan(1.5); expect(v.coming).toMatchObject([{ id: 'jogger' }]);
  });
  it('whoever has met them is not treated like somebody new, and an old save simply meets them again', () => {
    const save = createProgress(), g = emptyStreet(100, { save }); into(g, 'barrier', 1.3); pass(g, 2); expect(save.met).toEqual(['barrier']);
    const store = { getItem: () => JSON.stringify({ version: 1, best: 212, firstDone: true, walks: 40, wishes: ['lid'], nearly: ['belly', 'nope'] }), setItem() {} } as unknown as Storage, { progress } = load(store);
    expect(progress.best).toBe(212); expect(progress.met).toEqual([]); expect(progress.nearly).toEqual(['belly']);
  });
});
