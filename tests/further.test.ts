// Version 1.4: the things that stand further out. Each has rules of its own; all of them are proved, remembered, and kept away from somebody new.
import { describe, expect, it } from 'vitest';
import type { GameEvent, ObstacleId } from '../src/contract';
import { keep, load } from '../src/app/saves';
import { createBot, PERFECT } from '../src/core/bot';
import { createGame } from '../src/core/game';
import { wake } from '../src/core/live';
import { airTime, hicHeight, ownEvery } from '../src/core/physics';
import { createProgress, MEETS } from '../src/core/run';
import { createStreet, type Street } from '../src/core/street';
import { freshFrom, type Stretch } from '../src/core/stretch';
import { runs, type Thing } from '../src/core/things';
import { Pace } from '../src/core/pace';
import { BAND_F, DOG, PAIR_GAP, PIGEONS } from '../src/core/tuning';
import { BODY, CAT, FRESH, FRESH_IDS, HIC, KINDER, NEW, PROOF, SKATE, SPRINKLER, STEP } from '../src/core/tuning';
import { spraying, type Foothold } from '../src/core/way';
import { emptyStreet, hics, hold, pass, put, until } from './play';

const has = (events: GameEvent[], type: GameEvent['type']): boolean => events.some(e => e.type === type);
const store = (text?: string): Storage => { let v = text ?? null; return { getItem: () => v, setItem: (_: string, t: string) => { v = t; } } as unknown as Storage; };
const stretches = function* (street: Street, to: number): Generator<Stretch> { for (let x = 0; x < to; x = street.at(x).door) yield street.at(x); };
const thingsOf = (street: Street, to: number): Thing[] => [...stretches(street, to)].flatMap(s => s.things);

/** The touches of the way that the generator found, played on the real game; the last release may be `off` seconds early or late. As tests/long/fair.test.ts does it. */
function replay(street: Street, { start: from, things, treats }: Stretch, way: Foothold, off = 0): string | undefined {
  const g = emptyStreet(5), { run } = g, list: { press: number; release: number }[] = [];
  for (let f: Foothold | undefined = way; f?.before; f = f.before) if (!f.own) list.unshift({ press: f.press, release: f.hop.t - (f.hop.late ?? 0) });
  if (off && list.length) list[list.length - 1]!.release += off;
  run.street = street; run.live = things.map(wake); run.touched = true;
  for (const t of [...things, ...treats]) run.seen.add(t.key);
  Object.assign(run.body, { x: from, clock: 0, sinceLand: 0 });
  const start = run.t, end = off ? way.hop.t + airTime(way.hop.height) / 2 : Math.max(way.land + 4, (Math.max(...things.map(t => t.x + t.w), from) - from) / street.speed(from) * 1.15 + 1), /* version 1.5: what is walked through (a yawn, a parrot, a newspaper) can stand long after the last landing */ goal = things.length ? Math.max(...things.map(t => t.x + t.w - (runs(t.id) ? 6 : 0))) + BODY.half : from;
  for (let down = false; run.t - start < end && !run.fallen; g.step()) {
    const t = run.t - start, next = list[0];
    if (next && !down && t >= next.press) { g.press(); down = true; }
    if (next && down && t >= next.release) { g.release(); down = false; list.shift(); }
    if (!off && !next && run.body.x > goal) return undefined;
  }
  if (run.gags.length) return `${run.gags[0]} at ${run.body.x.toFixed(1)} m`;
  if (run.fallen) return `${run.fallen.by} at ${run.body.x.toFixed(1)} m`;
  return off ? undefined : `stopped at ${run.body.x.toFixed(1)} m, before ${goal.toFixed(1)} m`;
}

/** Streets are slow to make, so each is made once: for somebody who knows the way and has met nothing, for one who has met it all, and the street of the first evenings. */
const made = new Map<string, Street>(), SEEDS = Array.from({ length: 20 }, (_, i) => i + 1), FAR = 1500;
const streetOf = (seed: number, who: 'fresh' | 'met' | 'first'): Street => { const key = `${who}${seed}`; if (!made.has(key)) made.set(key, createStreet(seed, who === 'first' ? {} : { later: true, rows: true, ...(who === 'met' ? { known: FRESH_IDS } : { kinder: [...MEETS] }) })); return made.get(key)!; };

describe('further out: who meets what, and where', () => {
  it('somebody new never meets any of it: nothing before its distance, on any street', () => {
    for (const seed of SEEDS) for (const who of ['fresh', 'first'] as const) for (const t of thingsOf(streetOf(seed, who), FAR)) if (t.id in FRESH) expect(t.x, `${t.id}, seed ${seed}`).toBeGreaterThanOrEqual(FRESH[t.id]!.from);
    expect(Math.min(...FRESH_IDS.map(id => FRESH[id]!.from))).toBeGreaterThan(500);
  });
  it('once met, it may come 200 m sooner, and never before 300 m', () => {
    const first: Partial<Record<ObstacleId, number>> = {};
    const near = FRESH_IDS.filter(id => FRESH[id]!.from < 1000), sooner = (): boolean => near.every(id => (first[id] ?? Infinity) < FRESH[id]!.from); // each of them does so on one street in six or fewer: as many streets as it takes, and all of them hold to the limits
    for (let seed = 1; seed <= SEEDS.length || (seed <= 100 && !sooner()); seed++) for (const t of thingsOf(seed <= SEEDS.length ? streetOf(seed, 'met') : createStreet(seed, { later: true, rows: true, known: FRESH_IDS }), seed <= SEEDS.length ? FAR : 1000)) if (t.id in FRESH) {
      expect(t.x, t.id).toBeGreaterThanOrEqual(Math.max(NEW.never, FRESH[t.id]!.from - NEW.sooner)); first[t.id] = Math.min(first[t.id] ?? Infinity, t.x);
    }
    for (const id of near) expect(freshFrom(id, [id])).toBe(Math.max(300, FRESH[id]!.from - 200));
    for (const id of near) expect(first[id], id).toBeLessThan(FRESH[id]!.from); // and it does come sooner. What begins beyond 1000 m is looked at in the tests of its own band
  });
  it.each(FRESH_IDS.filter(id => FRESH[id]!.from < 2000).filter(id => !BAND_F.includes(id)))('the first %s that a save meets stands alone, with room before and after', id => {
    let n = 0;
    const late = FRESH[id]!.from >= 1760, still = FRESH_IDS.filter(q => FRESH[q]!.from >= FRESH[id]!.from); // so far out nobody meets forty things for the first time on one walk: there it is somebody who has met what comes before it
    for (const seed of late ? SEEDS.slice(0, 6) : SEEDS) {
      const street = late ? createStreet(seed, { later: true, rows: true, kinder: still, known: FRESH_IDS.filter(q => !still.includes(q)) }) : streetOf(seed, 'fresh'), all = thingsOf(street, FRESH[id]!.from < 1000 ? FAR : FRESH[id]!.from + 700), i = all.findIndex(t => t.id === id); // on one endless walk the first meetings wait for each other, so what begins far out is looked for further on
      if (i < 0) continue;
      const block = all.filter(t => t.kinder && Math.abs(t.x - all[i]!.x) < 9 && all.indexOf(t) >= i), last = block[block.length - 1]!, before = all[i - 1], after = all.slice(all.indexOf(last) + 1).find(t => !t.level), /* what stands on a scaffold belongs to it */ v = street.speed(all[i]!.x);
      expect(all[i]!.kinder, `seed ${seed}`).toBe(true); n++;
      if (before && before.x > street.at(all[i]!.x).start) expect((all[i]!.x - before.x - before.w) / v, `seed ${seed}, before`).toBeGreaterThan(KINDER.room * 0.95);
      if (after && after.x < street.at(all[i]!.x).door) expect((after.x - last.x - last.w) / v, `seed ${seed}, after`).toBeGreaterThan(KINDER.room * 0.95);
      expect(all.filter(t => t.id === id && t.kinder), `seed ${seed}`).toHaveLength(1); // the next one is like any other
    }
    expect(n).toBeGreaterThan(FRESH[id]!.from < 1000 ? 9 : late ? 4 : 0); // the further out, the more there is to choose from, and the less street before 1500 m
  });
  it('getting past one, or falling over it, is remembered in the save; an old save has met none, and loads', () => {
    const old = load(store(JSON.stringify({ version: 1, best: 212, met: ['ducks'], firstDone: true }))).progress;
    expect(old.met).toEqual(['ducks']); expect(old.best).toBe(212);
    const s = store(); keep({ progress: { ...createProgress(), met: ['ducks', ...FRESH_IDS] }, settings: { sound: true, music: true, vibration: true } }, s);
    expect(load(s).progress.met).toEqual(['ducks', ...FRESH_IDS]);
    expect(load(store(JSON.stringify({ version: 1, met: ['cat', 'cat', 'dragon', 7, 'constructor'] }))).progress.met).toEqual(['cat']);
  });
  it('and the street of the next walk knows: for a save that has met it, it comes sooner', () => {
    const firstOf = (met: ObstacleId[]): number => {
      let first = Infinity;
      for (let seed = 1; seed <= 6; seed++) { const g = createGame({ seed, save: { ...createProgress(), met, firstDone: true, walks: 9 }, later: true }); for (const t of thingsOf(g.run.street, 900)) if (t.id in FRESH) first = Math.min(first, t.x); }
      return first;
    };
    expect(firstOf([])).toBeGreaterThanOrEqual(550); expect(firstOf([...FRESH_IDS])).toBeLessThan(550); expect(firstOf([...FRESH_IDS])).toBeGreaterThanOrEqual(300);
  });
});

describe('further out: every street is still proved', () => {
  const both = (seed: number): Street => streetOf(Math.ceil(seed / 2), seed % 2 ? 'met' : 'fresh');
  it('twenty streets to 1500 m, half of them for a save that knows it all: the way that was found is walked on the real game', () => {
    for (let seed = 1; seed <= 20; seed++) { const street = both(seed); for (const s of stretches(street, FAR)) if (s.things.some(t => t.id in FRESH)) { const fell = replay(street, s, s.ways[0]!); if (fell) expect.fail(`seed ${seed}, ${s.from} m: ${fell}`); } }
  });
  it('and every release in it may be 0.04 s early or late', () => {
    const OFF = PROOF.margin - STEP;
    for (let seed = 1; seed <= 6; seed++) { const street = both(seed); for (const s of stretches(street, FAR)) if (s.things.some(t => t.id in FRESH)) for (let f: Foothold | undefined = s.ways[0]; f?.before; f = f.before) if (!f.own && f.lid === undefined) for (const off of [-OFF, OFF]) { const fell = replay(street, s, f, off); if (fell) expect.fail(`seed ${seed}, ${s.from} m, release at ${f.hop.t.toFixed(2)} s: ${fell}`); } }
  });
  it('a perfect player is not stopped by any of it, and needs no gag: 8 streets, to 1500 m', () => {
    for (let seed = 1; seed <= 8; seed++) {
      const g = createGame({ seed, later: true, rows: true, save: { ...createProgress(), met: seed % 2 ? [...MEETS] : [...KINDER.first] } }), bot = createBot(g, PERFECT, seed); g.run.touched = true;
      while (!g.run.fallen && g.run.body.x < FAR) { bot.play(); g.step(); g.drainEvents(); }
      expect(g.run.fallen?.by, `seed ${seed} at ${g.run.body.x.toFixed(0)} m`).toBeUndefined(); expect(g.run.gags, `seed ${seed}`).toEqual([]);
    }
  });
});

describe('the cat', () => {
  /** A cat `ahead` metres in front of him, and its bin behind it. */
  const scene = (ahead = 6, dist = 600) => { const g = emptyStreet(dist), x = g.run.body.x + BODY.half + ahead, cat = put(g, 'cat', x), bin = put(g, 'bin', x + 5.5); bin.cats = true; return { g, cat, bin }; };
  it('sleeps through a small hop over it, and its bin stands', () => {
    const { g, cat, bin } = scene(1.2), events = [...hold(g, 0.12), ...pass(g, 0.9)];
    expect(g.run.fallen).toBeUndefined(); expect(cat.off).toBeUndefined(); expect(has(events, 'catOff')).toBe(false); expect(bin.harmless).toBe(false);
    expect(g.run.body.x).toBeGreaterThan(cat.x + cat.w);
  });
  it('is fallen over by whoever walks into it, and that is remembered', () => {
    const save = createProgress(), g = emptyStreet(600, { save }), cat = put(g, 'cat', g.run.body.x + 2); g.run.touched = true; g.run.body.clock = 0;
    until(g, () => !!g.run.fallen, 3);
    expect(g.run.fallen).toMatchObject({ by: 'cat', kind: 'trip' }); expect(cat.off).toBeUndefined(); expect(save.met).toContain('cat');
    expect(g.view().texts.some(t => t.key.startsWith('fall.cat.'))).toBe(true);
  });
  it('is off at a loud hic less than 4 m in front of it, and knocks its bin flat: he walks through both', () => {
    const { g, cat, bin } = scene(3.9 + 0.6 * 4.5), was = cat.x; g.run.body.clock = 0;
    const events = [...hold(g, 0.6), ...pass(g, 0.05)]; // let go just inside 4 m
    expect(has(events, 'catOff')).toBe(true); expect(cat.harmless).toBe(true); expect(cat.off).toBeGreaterThan(0);
    const more = until(g, () => !!bin.flat, 2); expect(more).toContainEqual({ type: 'catKnock', id: 'bin' }); expect(bin.harmless).toBe(true);
    expect(g.run.body.x + BODY.half).toBeLessThan(was); // before he is even there
    g.run.body.clock = 0; pass(g, 0.5); const view = g.view().obstacles;
    expect(view.find(o => o.id === 'bin')!.flat).toBe(1); expect(view.find(o => o.id === 'cat')).toMatchObject({ y: CAT.seat }); expect(cat.sat).toBeGreaterThan(0);
    until(g, () => g.run.body.x > bin.x + bin.w + 1, 4); expect(g.run.fallen).toBeUndefined(); expect(g.run.chain).toBe(0); // and it is no lid any more
    expect(g.progress.met).toContain('cat');
  });
  it('is off from under his feet if he comes down on it: only walking into it ends a walk', () => {
    for (const lead of [0.5, 0.46, 0.43]) { const { g, cat, bin } = scene(4), v = g.run.street.speed(600); g.run.body.clock = 0; pass(g, 4.25 / v - lead - 0.1); const events = [...hold(g, 0.1), ...pass(g, 0.7)];
      expect(g.run.fallen, `${lead}`).toBeUndefined(); expect(has(events, 'catOff')).toBe(true); expect(cat.off).toBeGreaterThan(0); until(g, () => !!bin.flat, 2); } // and then it does what it does
  });
  it('hears nothing small, and nothing further away', () => {
    const near = scene(2.5); near.g.run.body.clock = 0; hold(near.g, 0.3); pass(near.g, 0.1); expect(near.cat.off).toBeUndefined(); // 1.25 m up: not loud
    const far = scene(4.6 + 0.6 * 4.5); far.g.run.body.clock = 0; hold(far.g, 0.6); pass(far.g, 0.05); expect(far.cat.off).toBeUndefined();
  });
  it('sends a cone rolling where the street is made of cones, and that cone passes no hiccup on', () => {
    const g = emptyStreet(600), x = g.run.body.x + BODY.half + 3.5, cat = put(g, 'cat', x), cone = put(g, 'cone', x + 5.5), next = put(g, 'cone', x + 7.5); cone.cats = true; g.run.body.clock = 0;
    const events = [...hold(g, 0.55), ...until(g, () => !!cone.flat, 2)];
    expect(events).toContainEqual({ type: 'catKnock', id: 'cone' }); expect(cat.x).toBe(cone.x); expect(cat.y).toBe(0);
    pass(g, 1.2); expect(next.caught).toBeUndefined(); expect(next.rung).toBeFalsy();
  });
  it('sits down by itself if nothing is there, and what stands in its way is not its business', () => {
    const g = emptyStreet(600), cat = put(g, 'cat', g.run.body.x + BODY.half + 3), bin = put(g, 'bin', cat.x + 11); g.run.body.clock = 0;
    hold(g, 0.6); pass(g, 1.6); expect(cat.sat).toBeGreaterThan(0); expect(cat.x - cat.lay!).toBeCloseTo(CAT.runs, 0); expect(bin.flat).toBeUndefined(); expect(bin.harmless).toBe(false);
  });
  it('comes with a bin, or with a cone in The hat\'s family, 1.7 s behind it', () => {
    let pairs = 0;
    for (const seed of SEEDS) { const street = streetOf(seed, 'met'), all = thingsOf(street, FAR); all.forEach((t, i) => { if (t.id !== 'cat') return; const next = all[i + 1]!; pairs++; expect(next.cats).toBe(true); expect(next.id).toBe(street.spot(t.x).place === 3 ? 'cone' : 'bin'); expect((next.x - t.x - t.w) / street.speed(t.x)).toBeCloseTo(PAIR_GAP['cat+bin']!, 1); }); }
    expect(pairs).toBeGreaterThan(5);
  });
});

describe('the sprinkler', () => {
  const scene = (beat: number, ahead = 10, dist = 700) => { const g = emptyStreet(dist), q = put(g, 'sprinkler', g.run.body.x + BODY.half + ahead); q.beat = beat; g.run.body.clock = 0; return { g, q }; };
  it('begins when he is 7 m away, waters the pavement for a second and rests for a second', () => {
    const { g, q } = scene(0), b = g.run.body; until(g, () => q.caught !== undefined, 3);
    expect(q.x - b.x - BODY.half).toBeCloseTo(SPRINKLER.wakes, 1); expect(q.act).toBe(1);
    const events = pass(g, 0.99); expect(q.act).toBe(1); expect(has(events, 'sprinkler')).toBe(false); expect(g.view().obstacles[0]).toMatchObject({ act: 1 }); expect(g.view().obstacles[0]!.beat).toBeCloseTo(0.99, 1);
    expect(pass(g, 0.03)).toContainEqual({ type: 'sprinkler', on: false }); expect(q.act).toBe(0);
  });
  it('wet under his feet, he slips; in the air over it, or on it while it rests, nothing happens', () => {
    const wet = scene(0.5, 7.5); until(wet.g, () => !!wet.g.run.fallen, 3); expect(wet.g.run.fallen).toMatchObject({ by: 'sprinkler', kind: 'trip' }); expect(wet.q.act).toBe(1); // he is there 1.6 s after it began: it has just come round again
    expect(wet.g.run.body.x).toBeGreaterThan(wet.q.x); expect(wet.g.run.body.x).toBeLessThan(wet.q.x + 0.1); // the middle of his feet, not his toes
    const dry = scene(1.5, 7.5); pass(dry.g, 2.2); expect(dry.g.run.fallen).toBeUndefined(); expect(dry.g.run.body.x).toBeGreaterThan(dry.q.x + 1); // the same walk, half a round later
    const over = scene(0.5, 7.5), v = over.g.run.street.speed(700); pass(over.g, 7.5 / v - 0.2); hold(over.g, 0.12); pass(over.g, 0.6);
    expect(over.g.run.fallen).toBeUndefined(); expect(over.g.run.body.x).toBeGreaterThan(over.q.x + 1); expect(over.g.run.nears).toEqual([]); // and nobody measures how far he was above the water
  });
  it('the way-finder knows its beat: at every moment it can begin, a perfect player gets past, sometimes by doing nothing', () => {
    let walked = 0, hopped = 0;
    for (let k = 0; k < SPRINKLER.beats; k++) for (const dist of [700, 1100]) {
      const { g, q } = scene(k * 2 / SPRINKLER.beats, 12, dist), bot = createBot(g, PERFECT, 3); let hics = 0;
      g.run.body.clock = -9; // no hiccup of his own
      until(g, () => { bot.play(); for (const e of g.drainEvents()) if (e.type === 'hic') hics++; return !!g.run.fallen || g.run.body.x > q.x + 2; }, 6);
      expect(g.run.fallen, `beat ${k}`).toBeUndefined(); if (hics) hopped++; else walked++;
    }
    expect(walked).toBeGreaterThan(3); expect(hopped).toBeGreaterThan(3);
  });
  it('is announced at the edge before it can be seen, and its round is the same for whoever comes at his pace', () => {
    const { g, q } = scene(0, 14); until(g, () => !!g.view().coming?.length, 3); expect(g.view().coming).toMatchObject([{ id: 'sprinkler' }]);
    const pace = new Pace(g.run.body.x, g.run.street.speed), at = pace.timeAt(q.x - SPRINKLER.wakes - BODY.half), t0 = g.run.t; until(g, () => q.caught !== undefined, 4);
    expect(g.run.t - t0).toBeCloseTo(at, 1);
    for (const beat of [0, 0.5, 1.25]) for (const since of [0, 0.4, 0.99, 1.01, 2.6]) expect(spraying(beat, since)).toBe((beat + since) % 2 < 1);
    expect(spraying(0, -0.1)).toBe(false);
  });
});

describe('the skateboard', () => {
  /** A board `ahead` metres in front of him. `air`: he hops so that he comes down on it; otherwise he walks into it. */
  const scene = (air: boolean, ahead = 5, dist = 800) => {
    const save = createProgress(), g = emptyStreet(dist, { save }), b = g.run.body, v = g.run.street.speed(dist), q = put(g, 'skateboard', b.x + BODY.half + ahead); b.clock = -9; g.run.touched = true;
    if (air) { pass(g, (ahead + BODY.half + q.w / 2) / v - airTime(HIC.low) - 0.12); hold(g, 0.1); }
    const events = until(g, () => !!g.run.ride, 3);
    return { g, q, b, events, save };
  };
  it('carries him for 2.5 s at his own pace when he comes down on it, the right way round, and his hiccups rest', () => {
    const { g, q, b, events, save } = scene(true); b.clock = 1.9; // his own hic would be due in a moment
    expect(events).toContainEqual({ type: 'skate', on: true, back: false }); expect(g.run.ride).toMatchObject({ back: false }); expect(save.met).toContain('skateboard');
    const x = b.x, more = pass(g, 2.4); expect(g.run.ride).toBeDefined(); expect(hics(more)).toEqual([]); expect(more.some(e => e.type === 'step')).toBe(false);
    expect(b.x - x).toBeCloseTo(2.4 * g.run.street.speed(800), 0); expect(q.x + q.w / 2).toBeCloseTo(b.x, 5); expect(g.view().hik.board).toMatchObject({ back: false }); expect(g.view().hik.due).toBeUndefined();
    expect(pass(g, 0.15)).toContainEqual({ type: 'skate', on: false, back: false }); expect(g.run.ride).toBeUndefined(); expect(b.clock).toBeLessThan(0.2); // rested: a whole wait until the next
    const was = q.x; pass(g, 1.5); expect(q.x).toBeGreaterThan(was + 1); expect(q.harmless).toBe(true); expect(g.run.fallen).toBeUndefined(); // and the board goes on alone
  });
  it('carries him anyway when he walks into it, backwards, and his own hiccup takes him off', () => {
    const { g, b, events } = scene(false); expect(events).toContainEqual({ type: 'skate', on: true, back: true }); expect(g.view().hik.board).toMatchObject({ back: true });
    b.clock = 1.2; const t0 = g.run.t, more = until(g, () => !g.run.ride, 3);
    expect(hics(more)).toMatchObject([{ how: 'own' }]); expect(more).toContainEqual({ type: 'skate', on: false, back: true, hopped: true }); expect(g.run.t - t0).toBeLessThan(1); expect(g.run.fallen).toBeUndefined();
    expect(g.view().texts.map(t => t.key)).toContain('skate.back');
  });
  it('goes through bins and cones, and kerbs do not count, for as long as it carries him and not a moment longer', () => {
    const { g, b } = scene(true), v = g.run.street.speed(800), kerb = put(g, 'kerb', b.x + 0.6 * v), bin = put(g, 'bin', b.x + 1.1 * v), cone = put(g, 'cone', b.x + 1.8 * v), late = put(g, 'bin', b.x + 3.2 * v);
    const events = until(g, () => !g.run.ride, 3);
    expect(events.filter(e => e.type === 'strike')).toEqual([{ type: 'strike', id: 'bin', n: 1 }, { type: 'strike', id: 'cone', n: 2 }]); expect(has(events, 'stumble')).toBe(false); expect(has(events, 'bounce')).toBe(false);
    expect([kerb.harmless, bin.harmless, cone.harmless, late.harmless]).toEqual([true, true, true, false]); expect(bin.flat).toBeGreaterThan(0.5); expect(cone.flat).toBeGreaterThan(0.5);
    expect(g.view().texts.map(t => t.key)).toContain('skate.strike');
    until(g, () => !!g.run.fallen, 3); expect(g.run.fallen!.by).toBe('bin'); // on foot again, a bin is a bin
  });
  it('lets him do everything he can do on foot: he ducks under a lamp post on it, and a hic takes him off it', () => {
    const { g, b } = scene(true), v = g.run.street.speed(800), lamp = put(g, 'lamp', b.x + BODY.half + 0.5 * v);
    pass(g, 0.3); g.press(); pass(g, 0.2 + (lamp.w + 2 * BODY.half) / v + 0.1); expect(g.run.fallen).toBeUndefined(); expect(g.run.ride).toBeDefined(); expect(b.x - BODY.half).toBeGreaterThan(lamp.x + lamp.w);
    g.release(); const events = [...g.drainEvents(), ...pass(g, 0.02)]; expect(g.run.ride).toBeUndefined(); expect(b.flying).toBe(true); expect(events).toContainEqual({ type: 'skate', on: false, back: false, hopped: true });
  });
  it('never ends a walk, however he meets it', () => {
    for (const lead of [0.3, 0.45, 0.6, 0.75, 0.9]) { // a small hop from every distance: over it, onto it, or short of it and into it
      const g = emptyStreet(800), b = g.run.body, v = g.run.street.speed(800), q = put(g, 'skateboard', b.x + BODY.half + 4); b.clock = -9;
      pass(g, 4 / v - lead); hold(g, 0.1); pass(g, 4); expect(g.run.fallen, `${lead}`).toBeUndefined(); expect(q.harmless || q.passed).toBe(true);
    }
  });
  it('the x on the pavement does not lie about it: none while his hiccups rest, and then where it comes', () => {
    const { g, b } = scene(true); b.clock = 1.5; pass(g, 1);
    expect(g.view().marks.filter(m => m.kind === 'x')).toEqual([]);
    until(g, () => g.view().marks.some(m => m.kind === 'x'), 6); const x = g.view().marks.find(m => m.kind === 'x')!.x, events = until(g, () => b.flying, 3);
    expect(hics(events)).toMatchObject([{ how: 'own' }]); expect(b.x).toBeCloseTo(x, 1); expect(g.run.t).toBeGreaterThan(2.5 + ownEvery(800) - 0.3);
    const back = scene(false); back.b.clock = 1; const at = back.g.view().marks.find(m => m.kind === 'x')!.x; until(back.g, () => back.b.flying, 3); expect(back.b.x).toBeCloseTo(at, 1); // backwards they do not rest
  });
  it('comes with two bins to send over, for whoever knows it', () => {
    let strikes = 0;
    for (const seed of SEEDS) { const street = streetOf(seed, 'met'), all = thingsOf(street, FAR); all.forEach((t, i) => { if (t.id === 'skateboard' && t.phrase === 'strike') { strikes++; expect([all[i + 1]!.id, all[i + 2]!.id]).toEqual(['bin', 'bin']); expect(all[i + 2]!.x - t.x).toBeLessThan(SKATE.ride * street.speed(t.x)); } }); }
    expect(strikes).toBeGreaterThan(3);
    for (const seed of SEEDS) for (const t of thingsOf(streetOf(seed, 'fresh'), FAR)) if (t.phrase === 'strike') expect(t.x).toBeGreaterThan(750); // and for nobody else, before he has met one
  });
});

describe('the pigeons', () => {
  const scene = (ahead = 4, dist = 900) => { const save = createProgress(), g = emptyStreet(dist, { save }), b = g.run.body, q = put(g, 'pigeons', b.x + BODY.half + ahead); b.clock = -9; g.run.touched = true; return { g, q, b, save }; };
  it('go up at any hic less than 5 m in front of them, however small, and his hat stays where it is', () => {
    const { g, q, b, save } = scene(4.9 + 0.1 * 4.5), events = [...hold(g, 0.1), ...pass(g, 0.02)];
    expect(events).toContainEqual({ type: 'pigeons', hat: false }); expect(q.harmless).toBe(true); expect(g.view().obstacles[0]!.off).toBeGreaterThan(0);
    b.clock = -9; pass(g, 2.5); expect(g.run.hat).toBeUndefined(); expect(g.run.fallen).toBeUndefined(); expect(save.met).toContain('pigeons');
    const far = scene(5.3 + 0.1 * 4.5); hold(far.g, 0.1); pass(far.g, 0.02); expect(far.q.off).toBeUndefined(); // further away they hear nothing
  });
  it('take his hat if he gets there without one: it waits ahead of him, as high as a glass of water, and a jump gets it back', () => {
    const { g, q, b } = scene(2), events = until(g, () => !!g.run.hat, 2);
    expect(events).toContainEqual({ type: 'pigeons', hat: true }); expect(b.x + BODY.half).toBeCloseTo(q.x, 1); expect(g.run.fallen).toBeUndefined();
    const from = b.x; pass(g, PIGEONS.flies + 0.05); const hat = g.view().hat!; expect(hat.x).toBeCloseTo(from + PIGEONS.ahead, 1); expect(hat.y).toBeCloseTo(PIGEONS.y, 0); expect(hat.back).toBeUndefined();
    const v = g.run.street.speed(900), up = airTime(hicHeight(0.4)) / 2; pass(g, (hat.x - b.x) / v - up - 0.4); const got = [...hold(g, 0.4), ...pass(g, up + 0.1)];
    expect(got).toContainEqual({ type: 'hatBack', caught: true }); pass(g, PIGEONS.back + 0.05); expect(g.view().hat).toBeUndefined(); expect(g.view().texts.map(t => t.key)).toContain('pigeons.back');
  });
  it('lets it go by itself when he has walked under it three times', () => {
    const { g, b } = scene(2); until(g, () => !!g.run.hat, 2); const spots = new Set<number>();
    const events = until(g, () => { b.clock = -9; if (g.run.hat && g.run.hat.back === undefined) spots.add(Math.round(g.run.hat.to[0])); return !g.run.hat; }, 12);
    expect(spots.size).toBe(PIGEONS.tries); expect(events).toContainEqual({ type: 'hatBack', caught: false }); expect(g.view().texts.map(t => t.key)).toContain('pigeons.gave'); expect(g.run.fallen).toBeUndefined();
  });
  it('never wait with it under something that hangs, and leave a hat alone that has a cone on it', () => {
    const { g, b } = scene(2), lamp = put(g, 'lamp', b.x + BODY.half + 2 + PIGEONS.ahead - 0.2); until(g, () => !!g.run.hat, 2);
    expect(g.run.hat!.to[0]).toBeGreaterThanOrEqual(lamp.x + lamp.w + PIGEONS.clear - 0.01);
    const coned = scene(2); coned.g.run.hats = 1; const events = pass(coned.g, 1.2); expect(events).toContainEqual({ type: 'pigeons', hat: false }); expect(coned.g.run.hat).toBeUndefined();
  });
  it('are in nobody\'s way: the way-finder walks straight through them', () => {
    const { g, q } = scene(6), bot = createBot(g, PERFECT, 3); let touches = 0;
    until(g, () => { bot.play(); if (g.run.body.holding) touches++; return g.run.body.x > q.x + 3; }, 4); expect(touches).toBe(0); expect(g.run.fallen).toBeUndefined();
  });
});

describe('the dog behind the fence', () => {
  const scene = (ahead = 5, dist = 1000) => { const save = createProgress(), g = emptyStreet(dist, { save }), b = g.run.body, q = put(g, 'dog', b.x + BODY.half + ahead); b.clock = 0.2; g.run.touched = true; return { g, q, b, save, v: g.run.street.speed(dist) }; };
  it('barks when he is 2 m away, and the bark sets off his own hiccup at once', () => {
    const { g, q, b, save } = scene(), events = until(g, () => q.caught !== undefined, 2);
    expect(q.x - b.x - BODY.half).toBeCloseTo(DOG.barks, 1); expect(events).toContainEqual({ type: 'bark', hic: true }); expect(hics(events)).toMatchObject([{ how: 'own', power: 0 }]); expect(b.flying).toBe(true); expect(b.clock).toBe(0);
    expect(g.view().obstacles[0]).toMatchObject({ id: 'dog', act: 1 }); pass(g, DOG.shows + 0.1); expect(g.view().obstacles[0]!.act).toBe(0);
    expect(g.view().texts.map(t => t.key)).toContain('dog.small'); expect(g.run.fallen).toBeUndefined(); pass(g, 1); expect(save.met).toContain('dog');
    expect(hics(pass(g, 1.5))).toHaveLength(1); // and then he is himself again: the next one in his own time
  });
  it('does nothing to somebody who is holding it in', () => {
    const { g, q, b, v } = scene(); pass(g, (5 - DOG.barks) / v - 0.3); g.press(); const events = pass(g, 0.6);
    expect(q.caught).toBeGreaterThan(0); expect(events).toContainEqual({ type: 'bark', hic: false }); expect(hics(events)).toEqual([]); expect(b.holding).toBe(true);
    g.release(); expect(hics(g.drainEvents())).toMatchObject([{ how: 'let' }]); expect(g.view().texts.map(t => t.key)).toContain('dog.held');
  });
  it('waits for his feet if he is in the air, and a touch before then swallows it', () => {
    const { g, q, b, v } = scene(); pass(g, (5 - DOG.barks) / v - 0.75); hold(g, 0.5); const events = until(g, () => q.caught !== undefined, 1);
    expect(b.flying).toBe(true); expect(events).toContainEqual({ type: 'bark', hic: true }); expect(hics(events)).toEqual([]);
    const landed = until(g, () => b.sinceLand < 0.02, 2); expect(hics([...landed, ...pass(g, 0.03)])).toMatchObject([{ how: 'let', power: 0 }]); // out it comes, a small one
    const quiet = scene(); pass(quiet.g, (5 - DOG.barks) / quiet.v - 0.75); hold(quiet.g, 0.5); until(quiet.g, () => quiet.q.caught !== undefined, 1); quiet.g.press();
    until(quiet.g, () => !quiet.b.flying, 2); expect(hics(pass(quiet.g, 0.1))).toEqual([]); expect(quiet.b.holding).toBe(true);
  });
  it('the x on the pavement says where: at the place where it will bark', () => {
    const { g, q, b } = scene(4); pass(g, 0.1); const x = g.view().marks.find(m => m.kind === 'x')!.x;
    expect(x).toBeCloseTo(q.x - DOG.barks - BODY.half, 1); until(g, () => b.flying, 2); expect(b.x).toBeCloseTo(x, 1);
  });
  it('with a lamp post behind it: the hiccup goes into the lamp, and holding while passing is the way', () => {
    const pair = () => { const s = scene(), lamp = put(s.g, 'lamp', s.q.x + s.q.w); return { ...s, lamp }; };
    const loud = pair(); until(loud.g, () => !!loud.g.run.fallen, 3); expect(loud.g.run.fallen).toMatchObject({ by: 'lamp', kind: 'bonk' });
    const held = pair(); pass(held.g, (5 - DOG.barks) / held.v - 0.2); held.g.press(); pass(held.g, 0.2 + (DOG.barks + held.q.w + held.lamp.w + 2 * BODY.half) / held.v + 0.06); held.g.release();
    pass(held.g, 1); expect(held.g.run.fallen).toBeUndefined(); expect(held.b.x).toBeGreaterThan(held.lamp.x + 2);
  });
  it('the way-finder knows all of it: a perfect player gets past the dog and its lamp post from wherever his own hiccup stands, and mostly leaves a dog alone that is alone', () => {
    let alone = 0;
    for (let i = 0; i < 24; i++) for (const lamp of [true, false]) {
      const { g, q, b } = scene(9 + (i % 3)), bot = createBot(g, PERFECT, i + 1); let touches = 0; b.clock = i / 12; if (lamp) put(g, 'lamp', q.x + q.w);
      until(g, () => { const was = b.holding; bot.play(); if (b.holding && !was) touches++; return !!g.run.fallen || b.x > q.x + 4; }, 6);
      expect(g.run.fallen?.by, `clock ${i / 12}, lamp ${lamp}`).toBeUndefined(); expect(g.run.gags).toEqual([]); if (!lamp && !touches) alone++;
    }
    expect(alone).toBeGreaterThan(12); // mostly he lets the dog do it
  });
  it('comes with a lamp post only for somebody who has met a dog', () => {
    let pairs = 0;
    for (const seed of SEEDS) { const street = streetOf(seed, 'met'), all = thingsOf(street, FAR); all.forEach((t, i) => { if (t.id === 'dog' && all[i + 1]?.id === 'lamp' && all[i + 1]!.x - t.x - t.w < 0.01) pairs++; }); }
    expect(pairs).toBeGreaterThan(0); // fewer, the more there is further out to choose from
    for (const seed of SEEDS) { const all = thingsOf(streetOf(seed, 'fresh'), FAR), i = all.findIndex(t => t.id === 'dog'); if (i >= 0 && all[i + 1]) expect(all[i + 1]!.x - all[i]!.x).toBeGreaterThan(2); }
  });
});
