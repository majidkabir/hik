// Section 15: her list, what comes true and what nearly does. Section 17: what the street remembers.
import { describe, expect, it } from 'vitest';
import type { FetchId, GameEvent, ObstacleId, WishId } from '../src/contract';
import { keep, load } from '../src/app/saves';
import { testOptions } from '../src/app/testing';
import { TEXT_KEYS } from '../src/content/strings';
import { WISHES } from '../src/content/wishes';
import { fall } from '../src/core/ending';
import type { Game } from '../src/core/game';
import { remembered } from '../src/core/memory';
import { createProgress, type Progress } from '../src/core/run';
import { createStreet } from '../src/core/street';
import { CLIMB, CONE, HIC, HOUSE, STEP, WISH } from '../src/core/tuning';
import { keyMetres } from '../src/core/visit';
import { atHerDoor, readyFor, refill, wanted } from '../src/core/wishes';
import { emptyStreet, hold, pass, put, until } from './play';

const knows = (more: Partial<Progress> = {}): Progress => ({ ...createProgress(), firstDone: true, ...more });
/** On an empty street, with this one on the list. */
function wishing(id: WishId, dist = 5): Game { return emptyStreet(dist, { save: knows({ list: [[id, 0]] }) }); }
const yes = (g: Game, id: WishId): boolean => g.progress.wishes.includes(id);
const drop = (g: Game, id: ObstacleId = 'bin'): void => { const q = put(g, id, g.run.body.x + 0.1); fall(g.run, { progress: g.progress, random: () => 0.5, emit: e => { if (e.type !== 'line') tell(g, e); }, gags: [], known: new Set(), taught: true, short: 0, ways: {}, lines: {}, goes: 1, sitting: 0 }, q); };
import { attend } from '../src/core/wishes';
const session = (g: Game) => ({ progress: g.progress, random: () => 0.5, emit: () => {}, gags: [], known: new Set<ObstacleId>(), taught: true, short: 0, ways: {}, lines: {}, goes: 1, sitting: 0 });
const tell = (g: Game, e: GameEvent): void => attend(g.run, session(g), e);
/** To her door: `cm` from the lock when it comes out. */
function atDoor(g: Game, cm: number, visit = g): void { until(visit, () => !!g.run.visit && !g.run.body.flying); g.run.visit!.cm = cm; g.run.visit!.since = 0; atHerDoor(g.run, session(g), g.run.visit!, cm / 100); }

describe('what comes true, and what nearly does', () => {
  it('lid: a bin from above, not a barrier', () => {
    const on = (id: ObstacleId): Game => { const g = wishing('lid'); tell(g, { type: 'bounce', id, n: 1, power: 0 }); return g; };
    expect(yes(on('bin'), 'lid')).toBe(true); expect(yes(on('barrier'), 'lid')).toBe(false);
  });
  it('three and five without the pavement', () => {
    for (const [id, n] of [['three', 3], ['five', 5]] as const) for (const m of [n - 1, n]) { const g = wishing(id); tell(g, { type: 'bounce', id: 'bin', n: m, power: 0 }); expect(yes(g, id), `${id} ${m}`).toBe(m === n); }
  });
  it('a hammock is a lid too', () => { const g = wishing('hammock'); tell(g, { type: 'bounce', id: 'bin', n: 1, power: 0 }); expect(yes(g, 'hammock')).toBe(false); tell(g, { type: 'bounce', id: 'hammock', n: 1, power: 0 }); expect(yes(g, 'hammock')).toBe(true); });
  it.each([['closer', 60], ['sandwich', 30], ['eleven', 11]] as const)('%s: %i cm', (id, cm) => {
    for (const n of [cm, cm + 1]) { const g = wishing(id, 40); atDoor(g, n); expect(yes(g, id), String(n)).toBe(n === cm); }
  });
  it('on the real door: let go at about 50 cm', () => {
    const g = wishing('closer', 40); until(g, () => !!g.run.visit && !g.run.body.flying);
    until(g, () => keyMetres(g.run.visit!, g.run.body.x) <= HOUSE.due + 0.05); hold(g, 0.72); expect(yes(g, 'closer')).toBe(true);
    pass(g, HOUSE.flight + WISH.after - 0.1); expect(g.view().wished).toBeUndefined(); pass(g, 0.3); expect(g.view().wished?.id).toBe('closer'); pass(g, WISH.shows); expect(g.view().wished).toBeUndefined();
  });
  it('two: at two doors running', () => {
    for (const [a, b, ok] of [[20, 30, true], [31, 20, false], [20, 45, false]] as const) { const g = wishing('two', 40); atDoor(g, a); g.run.visit!.cm = b; atHerDoor(g.run, session(g), g.run.visit!, b / 100); expect(yes(g, 'two')).toBe(ok); expect(!!g.run.claps).toBe(ok); }
  });
  it('hats through a door', () => {
    for (const [id, n] of [['hat', 1], ['hats3', 3]] as const) for (const m of [n - 1, n]) { const g = wishing(id, 40); g.run.hats = m; atDoor(g, 100); expect(yes(g, id)).toBe(m === n); }
  });
  it('loud: only the biggest, and only if he let it out', () => {
    const a = wishing('loud'); hold(a, HIC.bigFrom - 0.05); expect(yes(a, 'loud')).toBe(false);
    const b = wishing('loud'); hold(b, HIC.bigFrom + 0.05); expect(yes(b, 'loud')).toBe(true);
    const c = wishing('loud'); c.press(); pass(c, HIC.limit + 0.1); expect(yes(c, 'loud')).toBe(false);
  });
  it('lamp: a loud one close by, not a polite one', () => {
    for (const [held, ok] of [[0.3, false], [0.6, true]] as const) { const g = wishing('lamp'); put(g, 'lamp', g.run.body.x + 6); until(g, () => g.run.live[0]!.x - g.run.body.x < 3.2 + 4 * held); hold(g, held); expect(yes(g, 'lamp')).toBe(ok); }
  });
  it('near: 10 cm, not 11', () => { for (const cm of [10, 11]) { const g = wishing('near'); tell(g, { type: 'near', cm, x: 0 }); expect(yes(g, 'near')).toBe(cm === 10); } });
  it('bikes: from four metres away', () => {
    for (const [far, ok] of [[4.6, true], [3.2, false]] as const) { const g = wishing('bikes'), q = put(g, 'bikes', g.run.body.x + 12); until(g, () => q.x - g.run.body.x - 0.25 <= far + 0.4); hold(g, 0.12); pass(g, 0.1); expect(yes(g, 'bikes')).toBe(ok); }
  });
  it('preben: past two of them', () => {
    const g = wishing('preben'); for (const d of [3, 8]) put(g, 'hammock', g.run.body.x + d); g.press(); g.run.body.limit = 99; const [a, b] = g.run.live;
    until(g, () => a!.passed); pass(g, 0.05); expect(yes(g, 'preben')).toBe(false); until(g, () => b!.passed); pass(g, 0.05); expect(yes(g, 'preben')).toBe(true);
  });
  it('wave: four cones from one of his, and not from two', () => {
    const cones = (g: Game, n: number): void => { const v = g.run.street.speed(g.run.body.x); for (let i = 0; i < n; i++) put(g, 'cone', g.run.body.x + 4.2 + i * 0.61 * v); };
    const g = wishing('wave'); cones(g, 4); g.run.safe = 9; hold(g, 0.12); pass(g, 4 * CONE.puff + 0.2); expect(yes(g, 'wave')).toBe(true);
    const h = wishing('wave'); cones(h, 3); h.run.safe = 9; hold(h, 0.12); pass(h, 4 * CONE.puff + 0.2); expect(yes(h, 'wave')).toBe(false);
  });
  it('quiet: eight seconds between two', () => {
    const g = wishing('quiet'); hold(g, 0.12); g.run.body.water = 99; pass(g, 7.8); expect(yes(g, 'quiet')).toBe(false); pass(g, 0.3); expect(yes(g, 'quiet')).toBe(true);
    const h = wishing('quiet'); h.run.body.water = 99; pass(h, 9); expect(yes(h, 'quiet')).toBe(false); // there has to be one first
  });
  it('alone: 20 m and two things, without a touch', () => {
    const walk = (n: number, touch = false): Game => { const g = wishing('alone', 5); for (let i = 0; i < n; i++) put(g, 'lamp', g.run.body.x + 6 + i * 5); for (const q of g.run.live) q.startled = STEP; pass(g, 3); if (touch) { g.press(); g.release(); } pass(g, 4.4); return g; };
    expect(yes(walk(2), 'alone')).toBe(true); expect(yes(walk(1), 'alone')).toBe(false); expect(yes(walk(2, true), 'alone')).toBe(false);
  });
  it.each(['milk', 'pate', 'postcard', 'pencil', 'far', 'light'] as const)('%s: handed over at 60 cm. At 61 he has it still; if he falls it is gone', id => {
    const carry = WISHES.find(w => w.id === id)!.fetch!.id;
    const g = wishing(id, 40); g.run.carry = carry; atDoor(g, 61); expect(g.run.carry).toBe(carry); expect(g.view().hik.carry).toBe(carry); expect(yes(g, id)).toBe(false);
    atHerDoor(g.run, session(g), g.run.visit!, 0.6); expect(g.run.carry).toBeUndefined(); expect(yes(g, id)).toBe(true); expect(g.view().house!.took?.id).toBe(carry);
  });
  it('is taken by touching it, and he has only one hand free', () => {
    const g = wishing('milk'), b = g.run.body, thing = (id: FetchId, key: number) => ({ key, id: 'water' as const, fetch: id, x: b.x + 1, y: 0.5, wasX: 0, wasY: 0, t: 0, taken: 0 });
    g.run.snacks.push(thing('milk', 1)); pass(g, 0.4); expect(g.run.carry).toBe('milk'); expect(b.water).toBe(0);
    g.run.snacks.push(thing('bread', 2)); pass(g, 0.4); expect(g.run.carry).toBe('milk');
  });
  it('nothing comes true that is not on the list, before he knows the way, or twice', () => {
    const g = wishing('lid'); tell(g, { type: 'startle' }); expect(g.progress.wishes).toEqual([]);
    const h = emptyStreet(5, { save: createProgress() }); tell(h, { type: 'bounce', id: 'bin', n: 1, power: 0 }); expect(h.progress.wishes).toEqual([]);
    for (let i = 0; i < 2; i++) tell(g, { type: 'bounce', id: 'bin', n: 1, power: 0 }); expect(g.progress.wishes).toEqual(['lid']);
  });
});

describe('the list', () => {
  it('has 26, each with its words, and begins with the same three', () => {
    expect(WISHES).toHaveLength(26); for (const { id } of WISHES) expect(TEXT_KEYS).toContain(`wish.${id}`);
    expect(wanted(createProgress())).toEqual(['lid', 'closer', 'milk']);
  });
  it('what came true is crossed out on her slip, and a new one takes its place: at first at once, later now and then', () => {
    const g = emptyStreet(5, { save: knows() }); tell(g, { type: 'bounce', id: 'bin', n: 1, power: 0 }); drop(g);
    expect(g.view().wishes).toEqual([{ id: 'lid', done: true }, { id: 'closer', done: undefined }, { id: 'milk', done: undefined }, { id: 'hat', fresh: true }]);
    const six = WISHES.slice(0, WISH.eager).map(w => w.id), after = (thought: number, list: [WishId, number][]): WishId[] => { const p = knows({ wishes: six, list, thought }); refill(p); return wanted(p); };
    expect(after(WISH.every - 1, [['three', 2], ['milk', 1]])).toEqual(['three']); expect(after(WISH.every, [['three', 2]])).toEqual(['three', 'sandwich']);
    expect(after(0, [])).toEqual(['near']); // her list is never empty: one of those that take a while
    const most = [...new Set([...six, ...WISH.long])], bare = (thought: number): WishId[] => { const p = knows({ wishes: most, list: [], thought }); refill(p); return wanted(p); };
    expect(bare(WISH.atLeast - 1)).toEqual([]); expect(bare(WISH.atLeast)).toEqual(['three']);
  });
  it('never two of a kind if it can be helped', () => {
    const p = knows(); for (let i = 0; i < 18; i++) { p.wishes.push(wanted(p)[0]!); p.thought = 99; refill(p); const kinds = wanted(p).map(id => WISHES.find(w => w.id === id)!.kind); if (i < 13) expect(new Set(kinds).size, wanted(p).join()).toBe(kinds.length); }
  });
  it('after eight goes with the same one she lets it go, and it comes back at the end', () => {
    const save = knows({ list: [['lid', WISH.patience - 1], ['closer', 0], ['milk', 0]] }), g = emptyStreet(5, { save }); drop(g);
    const slip = g.view().wishes!; expect(slip[0]!.id).toBe('neverMind'); expect(slip.at(-1)).toMatchObject({ fresh: true }); expect(wanted(save)).not.toContain('lid'); expect(save.list.at(-1)).toEqual(['lid', 0]);
    save.wishes = WISHES.map(w => w.id).filter(id => !['lid', 'closer', 'milk'].includes(id)).slice(0, 18); save.wishes = WISHES.map(w => w.id).filter(id => id !== 'lid'); save.home = 1; refill(save); expect(wanted(save)).toEqual(['lid']);
  });
  it('after twenty there is one line; when he has been home, the rest', () => {
    const p = knows({ wishes: WISHES.slice(0, 19).map(w => w.id), list: [] }); refill(p, true); expect(wanted(p)).not.toContain('justYou');
    const g = emptyStreet(5, { save: p }), [id] = wanted(p); p.wishes.push(id!); g.run.errand.done.push(id!); drop(g);
    expect(g.view().wishes).toEqual([{ id, done: true }, { id: 'justYou', fresh: true }]); expect(g.run.justYou).toBe(false);
    p.home = 1; refill(p, true); expect(wanted(p)).toHaveLength(3); p.wishes = WISHES.map(w => w.id); refill(p); expect(wanted(p)).toEqual([]);
  });
  it('she gets ready in eight steps', () => { expect([0, 2, 3, 8, 9, 18, 19, 20, 24].map(n => readyFor(knows({ wishes: WISHES.slice(0, n).map(w => w.id) })))).toEqual([0, 0, 1, 2, 3, 6, 7, 8, 8]); });
  it('is kept, and a save from before it opens with the first three', () => {
    let text = ''; const store = { getItem: () => text, setItem: (_: string, t: string) => { text = t; } } as unknown as Storage, settings = { sound: true, music: true, vibration: true };
    const progress = knows({ wishes: ['lid', 'milk'], list: [['closer', 3], ['hat', 0], ['near', 1], ['wave', 0]], thought: 2, home: 2, memory: { woken: 3, startled: 11, metres: 26000, threeHats: true, falls: { by: 'bin', n: 2 } } });
    keep({ progress, settings }, store); expect(load(store).progress).toEqual({ ...progress, wishes: ['lid', 'milk'] });
    text = JSON.stringify({ version: 1, best: 212, closest: 9, missed: 4, excuses: ['bin.1'], notes: ['lace'], firstDone: true }); const old = load(store).progress;
    expect(old).toMatchObject({ best: 212, closest: 9, excuses: ['bin.1'], notes: ['lace'], home: 0 }); expect(wanted(old)).toEqual(['lid', 'closer', 'milk']);
    text = JSON.stringify({ version: 1, firstDone: true, wishes: ['nope', 'lid', 7], list: [['x', 1], ['milk', 'y'], ['milk', 2], 4], street: { falls: { by: 'nobody', n: 3 }, woken: -1 }, home: 'often' }); const odd = load(store).progress;
    expect(odd).toMatchObject({ wishes: ['lid'], home: 0, memory: { woken: 0 } }); expect(odd.memory.falls).toBeUndefined(); expect(odd.list.filter(([id]) => id === 'milk')).toHaveLength(1);
  });
  it('can be asked for in the address, and leaves no trace', () => {
    const t = testOptions(new URLSearchParams('wish=bikes')), p = createProgress(); t.prepare!(p); expect(wanted(p)[0]).toBe('bikes'); expect(t.leavesNoTrace).toBe(true);
    const h = testOptions(new URLSearchParams('home=1')), q = createProgress(); h.prepare!(q); expect(wanted(q)).toEqual(['justYou']); expect(h.dist).toBeGreaterThan(0);
  });
});

it('what she wants fetched is once on every street, where it belongs and in the clear', () => {
  const found: Partial<Record<FetchId, number>> = {}, N = 24;
  for (const { fetch } of WISHES) if (fetch) for (let i = 1; i <= N; i++) {
    const s = createStreet(i * 7, { later: true, rows: true, fetch: [fetch] }), all: { x: number; place: number }[] = [];
    for (let x = 0; x < (fetch.from ? 1000 : 500); x = s.at(x).door) { const st = s.at(x); for (const t of st.treats) if (t.fetch) { all.push({ x: t.x, place: st.place }); expect(st.zones.some(z => t.x > z.from && t.x < z.to && !z.ids.includes('catching'))).toBe(false); expect(st.things.some(q => q.x - 0.5 < t.x && q.x + q.w + 0.5 > t.x)).toBe(false); if (fetch.last) expect(st.things.every(q => q.x < t.x)).toBe(true); } }
    expect(all.length).toBeLessThanOrEqual(1); if (all.length) { found[fetch.id] = (found[fetch.id] ?? 0) + 1; if (fetch.place) expect(all[0]!.place).toBe(fetch.place); if (fetch.from) expect(all[0]!.x).toBeGreaterThan(fetch.from); }
  }
  for (const { fetch } of WISHES) if (fetch) expect(found[fetch.id], fetch.id).toBeGreaterThan(N * (fetch.place ? 0.65 : 0.95)); // in one place there may be too much going on
});

describe('the door climbs', () => {
  it('asks more every time', () => {
    const seen: [number | undefined, boolean][] = [];
    for (let doors = 0; doors < 6; doors++) for (const cm of [CLIMB.sandwich[Math.min(4, doors)]!, CLIMB.sandwich[Math.min(4, doors)]! + 2]) {
      const g = emptyStreet(40, { save: knows() }); g.run.doors = doors; until(g, () => !!g.run.visit && !g.run.body.flying); const { climb } = g.view().house!;
      until(g, () => keyMetres(g.run.visit!, g.run.body.x) <= HOUSE.due + 0.03); g.press(); until(g, () => keyMetres(g.run.visit!, g.run.body.x) * 100 <= cm - 0.2); g.release(); seen.push([climb, g.run.snacks.some(q => q.id === 'sandwich')]);
    }
    expect(seen).toEqual([1, 2, 3, 4, 5, 5].flatMap(n => [[n, true], [n, false]]));
  });
});

describe('the street remembers', () => {
  it('nothing at first, and each thing in its time', () => {
    expect(remembered(createProgress())).toBeUndefined();
    const m = createProgress().memory; expect(remembered(knows({ lids: 24, memory: { ...m, woken: 4, startled: 9, metres: 24999, falls: { by: 'bin', n: 2 } } }))).toBeUndefined();
    expect(remembered(knows({ lids: 25, home: 1, notes: ['lace'], memory: { woken: 5, startled: 10, metres: 25000, threeHats: true, falls: { by: 'bin', n: 3 } } }))).toEqual({ preben: true, mats: true, glasses: true, gap: true, photo: true, sign: true, wave: true, cushion: 'bin' });
  });
  it('three times over the same thing: a cushion, for one go', () => {
    const save = knows(); let g = emptyStreet(5, { save });
    for (let i = 0; i < 4; i++) { drop(g, 'barrier'); g = emptyStreet(5, { save }); expect(g.view().remembers?.cushion).toBe(i === 2 ? 'barrier' : undefined); }
  });
});
