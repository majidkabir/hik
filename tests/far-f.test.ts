// Band F of the further things, from 2500 m: the rules of each, and the proof of the stretches in which they stand. Who meets what and where, for all further things at once, is in further.test.ts.
// A street is made from his own front door on, and these things begin 2500 m from it: so here single stretches are made, between two doors far out (stretchAt), and not whole streets.
import { describe, expect, it } from 'vitest';
import type { GameEvent, ObstacleId } from '../src/contract';
import { translate } from '../src/content/strings';
import { beltOf } from '../src/core/belts';
import { createBot, PERFECT, PRACTISED } from '../src/core/bot';
import { wake, type Live } from '../src/core/live';
import { airTime, ownEvery, spotAt, walkSpeed } from '../src/core/physics';
import { createRandom } from '../src/core/random';
import { createProgress } from '../src/core/run';
import type { Street } from '../src/core/street';
import { buildStretch, freshFrom, type Stretch } from '../src/core/stretch';
import { speedAt } from '../src/core/belts';
import { runs } from '../src/core/things';
import { spits } from '../src/core/far-f';
import { BAND, BAND_F, BODY, BUBBLE, CASTLE, FEATHER, FOUNTAIN, REVOLVE, SPRINGS, FRESH, FRESH_IDS, HARMLESS, HOUSE, KINDER, LATER, NEW, PROOF, STEP, WALKWAY } from '../src/core/tuning';
import type { Foothold } from '../src/core/way';
import { emptyStreet, hics, hold, pass, put, until } from './play';

type Game = ReturnType<typeof emptyStreet>;
const things = (events: GameEvent[], id: string): string[] => events.flatMap(e => (e.type === 'thing' && e.id === id ? [e.what] : []));
const texts = (g: Game): string[] => g.view().texts.map(t => t.key);
/** A street with nothing on it and nothing drunk about it, somewhere in band F, and no hiccup of his own. */
const empty = (dist = 2700, save = createProgress()): Game => { const g = emptyStreet(dist, { save }); for (const x of [dist, dist + 120]) g.run.street.at(x).zones.length = 0; g.run.touched = true; g.run.body.clock = -9; return g; };
/** Puts a thing `ahead` metres in front of his toes, and tells the street about it. */
const lay = (g: Game, id: ObstacleId, ahead: number): Live => { const q = put(g, id, g.run.body.x + BODY.half + ahead), belt = beltOf(q), s = g.run.street.at(g.run.body.x); if (belt) (s.belts ??= []).push(belt); return q; };

/** One stretch between two doors, `from` metres from home, for the sake of `about`. met: a save that knows all of it, and `about` has stood least on this street; otherwise he has met everything but that. */
export function stretchAt(seed: number, from: number, about: ObstacleId, met: boolean): { street: Street; s: Stretch } {
  const spot = spotAt(from, LATER.ends, n => ([0, 1, 2, 3, 4]).map(i => ((i + n + seed) % 5 + 1) as 1 | 2 | 3 | 4 | 5)), rest = FRESH_IDS.filter(id => id !== about);
  const work = buildStretch(spot, spot.from + HOUSE.landing, createRandom(seed * 977 + from), { firstRun: false, later: true, rows: true, nextBoo: 1e9, said: [], stood: [...rest, ...rest], known: met ? FRESH_IDS : rest, kinder: met ? [] : [about] });
  let made = work.next(); while (!made.done) made = work.next();
  const s = made.value;
  return { s, street: { head: LATER.head, spot: () => spot, at: () => s, prepare: () => {}, ready: () => true, speed: x => speedAt(s.belts ?? [], x, walkSpeed(x)), lean: () => 0, ground: () => 0 } };
}
/** Of each of them, five stretches in which it stands for whoever knows it and five for whoever does not, on a street that does not lean. Made once: they take a while. */
const all: { street: Street; s: Stretch; name: string }[] = [], STARTS = [2345, 2445, 2550, 2650, 2745, 2850, 3045, 3150, 3245, 3350];
function stretches(): typeof all {
  if (all.length) return all;
  for (const id of BAND_F) for (const met of [true, false]) {
    const from = FRESH[id]!.from - (met ? NEW.sooner : 0), starts = STARTS.filter(x => x > from - 60);
    for (let seed = 1, n = 0; seed <= 80 && n < 5; seed++) { const { street, s } = stretchAt(seed, starts[seed % Math.min(4, starts.length)]!, id, met); if (s.things.some(t => t.id === id) && !s.zones.some(z => z.ids.includes('lean'))) { n++; all.push({ street, s, name: `seed ${seed}, ${s.from} m, ${id}, ${met ? 'met' : 'new'}` }); } }
  }
  return all;
}
/** The touches of the way that was found, on the real game; one release may be early or late. As further.test.ts does it. */
export function replay(street: Street, { start: from, things: list, treats }: Stretch, way: Foothold, off = 0): string | undefined {
  const g = emptyStreet(5), { run } = g, plan: { press: number; release: number }[] = [];
  for (let f: Foothold | undefined = way; f?.before; f = f.before) if (!f.own) plan.unshift({ press: f.press, release: f.hop.t });
  if (off && plan.length) plan[plan.length - 1]!.release += off;
  run.street = street; run.live = list.map(wake); run.touched = true; run.place = street.spot(from).place;
  for (const t of [...list, ...treats]) run.seen.add(t.key);
  Object.assign(run.body, { x: from, clock: 0, head: 0, sinceLand: 0 }); run.body.clock = LATER.head;
  const start = run.t, goal = list.length ? Math.max(...list.map(t => t.x + t.w - (runs(t.id) ? 6 : 0))) + BODY.half : from, end = off ? way.land : way.land + 40;
  for (let down = false; run.t - start < end && !run.fallen; g.step()) {
    const t = run.t - start, next = plan[0];
    if (next && !down && t >= next.press) { g.press(); down = true; }
    if (next && down && t >= next.release) { g.release(); down = false; plan.shift(); }
    if (!next && run.body.x > goal) return undefined;
  }
  if (run.gags.length) return `${run.gags[0]} at ${run.body.x.toFixed(1)} m`;
  return run.fallen ? `${run.fallen.by} at ${run.body.x.toFixed(1)} m` : off ? undefined : 'he never got there';
}

describe('band F', () => {
  it('stands from 2500 m, 200 m sooner once met, and every one of them has words in three languages', () => {
    for (const id of BAND_F) { expect(FRESH[id]!.from, id).toBeGreaterThanOrEqual(2500); expect(FRESH[id]!.from).toBeLessThan(3000); expect(FRESH_IDS).toContain(id); }
    for (const id of BAND_F) for (const lang of ['en', 'da', 'fa'] as const) for (const key of [`fall.${id}.1`, `fall.${id}.2`, `fall.${id}.3`, `note.${id}`, `name.${id}`]) { const text = translate(lang, key); expect(text, key).not.toBe(key); expect(text.length, key).toBeGreaterThan(2); }
  });
  it('is really there in the stretches that are proved: each of them, for whoever knows it and for whoever does not', () => {
    const seen = (id: ObstacleId, how: string): number => stretches().filter(({ s, name }) => name.endsWith(how) && s.things.some(t => t.id === id)).length;
    for (const id of BAND_F) for (const how of ['met', 'new']) expect(seen(id, how), `${id}, ${how}`).toBeGreaterThan(id === 'springs' ? 0 : 1);
    for (const { s, name } of stretches()) for (const t of s.things) if (BAND_F.includes(t.id)) expect(t.x, `${t.id}, ${name}`).toBeGreaterThanOrEqual(FRESH[t.id]!.from - (t.kinder ? 0 : NEW.sooner));
  });
  it('sooner than its distance for whoever has met it; and the first one that a save meets stands alone, with room before and after', () => {
    for (const id of BAND_F) expect(freshFrom(id, [id])).toBe(FRESH[id]!.from - NEW.sooner);
    expect(BAND_F.filter(id => stretches().some(({ s }) => s.things.some(t => t.id === id && t.x < FRESH[id]!.from))).length).toBeGreaterThan(BAND_F.length * 0.7);
    let n = 0; for (const { street, s, name } of stretches()) s.things.forEach((t, i) => {
      if (!t.kinder || !BAND_F.includes(t.id)) return; n++; const v = street.speed(t.x - 1), before = s.things[i - 1], after = s.things.slice(i + 1).find(q => q.id !== t.id);
      expect(s.things.filter(q => q.id === t.id && q.kinder), name).toHaveLength(1); if (before) expect((t.x - before.x - before.w) / v, `${t.id}, ${name}, before`).toBeGreaterThan(KINDER.room * 0.95);
      if (after && t.id !== 'band') expect((after.x - t.x - t.w) / walkSpeed(t.x), `${t.id}, ${name}, after`).toBeGreaterThan(KINDER.room * 0.95);
    }); expect(n).toBeGreaterThan(20);
  });
  it('the way that was found is walked on the real game, and he does not fall', () => {
    for (const { street, s, name } of stretches()) { const fell = replay(street, s, s.ways[0]!); if (fell) expect.fail(`${name}: ${fell}`); }
  });
  it('and every release in it may be 0.04 s early or late', () => {
    const OFF = PROOF.margin - STEP;
    for (const { street, s, name } of stretches().filter((_, i) => i % 2 === 0)) for (let f: Foothold | undefined = s.ways[0]; f?.before; f = f.before) if (!f.own && f.lid === undefined) for (const off of [-OFF, OFF]) { const fell = replay(street, s, f, off); if (fell) expect.fail(`${name}, release at ${f.hop.t.toFixed(2)} s, ${off.toFixed(2)}: ${fell}`); }
  });
});

describe('the moving walkway', () => {
  it('carries him on at half as fast again, on his feet and in the air, and nothing of it is in his way', () => {
    const save = createProgress(), g = empty(2900, save), b = g.run.body, q = lay(g, 'walkway', 3), v = walkSpeed(2900);
    const on = until(g, () => b.x >= q.x + 0.1, 3); expect(things(on, 'walkway')).toEqual(['on']); expect(save.met).toContain('walkway');
    let x = b.x; pass(g, 0.5); expect((b.x - x) / 0.5).toBeCloseTo(v * WALKWAY.fast, 1); expect(g.view().obstacles[0]).toMatchObject({ id: 'walkway', act: 1 });
    hold(g, 0.1); x = b.x; pass(g, 0.2); expect(b.flying).toBe(true); expect((b.x - x) / 0.2).toBeCloseTo(v * WALKWAY.fast, 1);
    until(g, () => b.x > q.x + q.w + 0.1, 2); x = b.x; pass(g, 0.3); expect((b.x - x) / 0.3).toBeCloseTo(v, 1); expect(g.view().obstacles[0]!.act).toBe(0);
    pass(g, 0.5); expect(texts(g)).toContain('note.walkway'); expect(g.run.fallen).toBeUndefined(); expect(g.run.nears).toEqual([]); expect(HARMLESS).toContain('walkway');
  });
  it('the x and the o know it: a hiccup on it comes down where they say', () => {
    const g = empty(2900), b = g.run.body, q = lay(g, 'walkway', 1); until(g, () => b.x > q.x - 0.8, 2); g.press(); pass(g, 0.4);
    const o = g.view().marks.find(m => m.kind === 'o')!.x; g.release(); until(g, () => !b.flying, 2); expect(b.x).toBeCloseTo(o, 1); expect(b.x - q.x).toBeGreaterThan(3.2);
  });
  it('and so does the bot: over a bin that stands close behind it', () => {
    for (const gap of [1.5, 2.2, 2.8]) { const g = empty(2900), b = g.run.body; lay(g, 'walkway', 6); const bin = lay(g, 'bin', 14 + gap), bot = createBot(g, PERFECT, 3); until(g, () => { bot.play(); return !!g.run.fallen || b.x > bin.x + bin.w + 1; }, 8); expect(g.run.fallen, `${gap}`).toBeUndefined(); }
  });
});

describe('the red carpet', () => {
  it('lets his own hiccups rest for as long as he is on it, and the next one is a whole wait after it', () => {
    const save = createProgress(), g = empty(2690, save), b = g.run.body, q = lay(g, 'carpet', 3); b.clock = ownEvery(2690) - 1.2; // it would be due when he is on it
    const events = until(g, () => b.x >= q.x + q.w, 5); expect(hics(events)).toEqual([]); expect(things(events, 'carpet')).toEqual(['unrolls', 'on']); expect(save.met).toContain('carpet'); expect(b.clock).toBeLessThan(0.02);
    expect(hics(pass(g, ownEvery(2690) - 0.1))).toEqual([]); expect(hics(pass(g, 0.2))).toMatchObject([{ how: 'own' }]); expect(g.run.fallen).toBeUndefined(); expect(texts(g)).toContain('note.carpet');
  });
  it('is unrolled before he is there, and not much before', () => {
    const g = empty(2690), b = g.run.body, q = lay(g, 'carpet', 12), len = (): number => g.view().obstacles[0]!.f!.len!;
    expect(len()).toBe(0); until(g, () => q.x - b.x < 5, 5); expect(len()).toBeGreaterThan(4); expect(len()).toBeLessThan(8); until(g, () => q.x - b.x < 1.4, 5); expect(len()).toBeCloseTo(q.w, 5);
  });
  it('a finger does there what it always does; and neither the x nor the feeling says that one is coming', () => {
    const g = empty(2690), b = g.run.body; lay(g, 'carpet', 1); b.clock = ownEvery(2690) - 0.5; expect(g.view().marks).toEqual([]); expect(g.view().hik.due).toBeUndefined();
    pass(g, 1); expect(g.view().marks).toEqual([]); expect(hics(hold(g, 0.3))).toMatchObject([{ how: 'let' }]); expect(b.flying).toBe(true);
    const far = empty(2690), x = far.run.body; lay(far, 'carpet', 4); x.clock = ownEvery(2690) - 0.5; expect(far.view().marks.filter(m => m.kind === 'x')).toHaveLength(1); expect(far.view().hik.due).toBeGreaterThan(0.4); // before it, it does come
  });
});

describe('the plank over the trench', () => {
  const scene = (ahead = 3, dist = 2700) => { const save = createProgress(), g = empty(dist, save); return { g, b: g.run.body, q: lay(g, 'plank', ahead), save }; };
  it('is walked across by whoever has no hiccup in him, or holds it in', () => {
    const { g, b, q } = scene(); until(g, () => b.x > q.x + 2, 3); expect(g.view().obstacles[0]).toMatchObject({ id: 'plank', act: 1 }); expect(g.view().obstacles[0]!.f!.hikX).toBeCloseTo(2, 0);
    until(g, () => b.x > q.x + q.w + 0.6, 3); expect(g.run.fallen).toBeUndefined(); expect(g.run.nears).toEqual([]); expect(texts(g)).toContain('note.plank');
    const held = scene(2); held.b.clock = 1.7; held.g.press(); until(held.g, () => held.b.x > held.q.x + held.q.w, 1.34); held.g.release(); pass(held.g, 0.1); expect(held.g.run.fallen).toBeUndefined(); expect(held.b.flying).toBe(true);
  });
  it('and any hiccup on it is the end: his own, one that he lets go, and one that slips; a sandwich helps', () => {
    for (const how of ['own', 'let', 'slip'] as const) {
      const { g, b, q, save } = scene(); if (how === 'slip') { pass(g, 0.05); g.press(); } until(g, () => b.x > q.x + 1.5, 3); if (how === 'own') b.clock = 9; if (how === 'let') hold(g, 0.1); if (how === 'slip') b.hold = 1.34;
      const events = pass(g, 0.05); expect(g.run.fallen, how).toMatchObject({ by: 'plank', kind: 'out' }); expect(b.x).toBeLessThan(q.x + q.w); if (how !== 'let') { expect(hics(events)).toMatchObject([{ how }]); expect(things(events, 'plank')).toEqual(['swings']); }
      expect(texts(g).filter(k => k.startsWith('fall.')), how).toEqual([expect.stringMatching(/^fall\.plank\.[123]$/)]); expect(save.met).toContain('plank'); expect(g.view().obstacles[0]!.f!.wobble).toBeGreaterThan(0.8);
    }
    const lucky = scene(); lucky.g.run.sandwich = true; until(lucky.g, () => lucky.b.x > lucky.q.x + 1, 3); lucky.b.clock = 9; pass(lucky.g, 0.05); expect(lucky.g.run.fallen).toBeUndefined(); expect(lucky.b.flying).toBe(true); until(lucky.g, () => lucky.b.x > lucky.q.x + 6, 3); expect(lucky.g.run.fallen).toBeUndefined();
  });
  it('nothing happens to whoever comes down on it, and a perfect player holds it in, whenever his own is due', () => {
    const { g, b, q } = scene(1.4); hold(g, 0.1); until(g, () => !b.flying, 2); expect(b.x).toBeGreaterThan(q.x); expect(b.x).toBeLessThan(q.x + q.w); pass(g, 0.3); expect(g.run.fallen).toBeUndefined();
    let touched = 0; for (let k = 0; k < 12; k++) { const { g, b, q } = scene(8), bot = createBot(g, PERFECT, 3); let held = false; b.clock = k * ownEvery(2700) / 12; until(g, () => { bot.play(); held ||= b.holding; return !!g.run.fallen || b.x > q.x + q.w + 2; }, 6); expect(g.run.fallen, `${k}`).toBeUndefined(); if (held) touched++; }
    expect(touched).toBeGreaterThan(2);
  });
});

describe('the soap bubble', () => {
  const scene = (ahead = 3) => { const save = createProgress(), g = empty(2520, save); return { g, b: g.run.body, q: lay(g, 'bubble', ahead), save }; };
  const inIt = (s: ReturnType<typeof scene>) => { until(s.g, () => s.b.x > s.q.x + 0.5, 3); s.b.clock = 9; const events = pass(s.g, 0.05); expect(things(events, 'bubble')).toEqual(['up']); return s; };
  it('is nothing to walk through', () => { const { g, b, q } = scene(), events = until(g, () => b.x > q.x + q.w + 1, 3); expect(things(events, 'bubble')).toEqual([]); expect(b.float).toBeUndefined(); expect(g.run.fallen).toBeUndefined(); expect(g.view().obstacles[0]!.f).toBeUndefined(); });
  it('takes him up when he hiccups in it, slowly, and pops after two seconds by itself', () => {
    const { g, b, q, save } = inIt(scene()); expect(save.met).toContain('bubble'); expect(b.flying).toBe(true); const x = b.x, y = b.y; pass(g, 1);
    expect(b.x - x).toBeCloseTo(walkSpeed(2520), 1); expect(b.y - y).toBeCloseTo(BUBBLE.rises, 2); expect(g.view().obstacles[0]!.f!.y).toBeCloseTo(b.y - BUBBLE.under, 1); expect(q.x + q.w / 2).toBeCloseTo(b.x, 2);
    const events = until(g, () => b.float === undefined, 2); expect(b.y).toBeCloseTo(BUBBLE.lasts * BUBBLE.rises, 1); expect(things([...events, ...pass(g, 0.02)], 'bubble')).toEqual(['pop']); expect(g.view().obstacles[0]!.f!.pop).toBeLessThan(0.2);
    until(g, () => !b.flying, 1); expect(b.y).toBe(0); expect(hics(pass(g, 1))).toEqual([]); expect(g.run.fallen).toBeUndefined(); expect(texts(g)).toContain('note.bubble');
  });
  it('pops at a touch, at the height that he wants, and the touch is no hiccup', () => {
    const { g, b } = inIt(scene()); pass(g, 0.8); const y = b.y; g.press(); expect(b.float).toBeUndefined(); expect(b.holding).toBe(false); pass(g, 0.05); g.release(); expect(b.y).toBeLessThan(y);
    const events = until(g, () => !b.flying, 1); expect(hics([...events, ...pass(g, 0.3)])).toEqual([]);
  });
  it('takes the knock for him, and he floats over what is lower than he is', () => {
    const { g, b } = inIt(scene()), bin = lay(g, 'bin', 0.4); until(g, () => b.float === undefined, 1); pass(g, 1.2); expect(bin.harmless).toBe(true); expect(g.run.fallen).toBeUndefined();
    const high = inIt(scene()), low = lay(high.g, 'bin', 6); until(high.g, () => high.b.x > low.x + low.w + 0.3, 3); expect(high.b.float).toBeGreaterThan(1); expect(low.harmless).toBe(false); expect(high.g.run.fallen).toBeUndefined();
  });
  it('nobody has to go up in it: a perfect player holds it in, or walks through', () => {
    for (let k = 0; k < 12; k++) { const { g, b, q } = scene(7), bot = createBot(g, PERFECT, 3); b.clock = k * ownEvery(2520) / 12; let up = false; until(g, () => { bot.play(); up ||= b.float !== undefined; return b.x > q.x + q.w + 2; }, 6); expect(up, `${k}`).toBe(false); expect(g.run.fallen).toBeUndefined(); }
  });
});

describe('the marching band', () => {
  it('comes in a row of three towards him, each a hop of its own; the first time low, higher, high', () => {
    let rows = 0; const seen = new Set<string>();
    for (const { street, s, name } of stretches()) s.things.forEach((t, i) => {
      if (t.id !== 'band' || s.things[i - 1]?.id === 'band') return; const row: typeof s.things = []; for (let k = i; s.things[k]?.id === 'band'; k++) row.push(s.things[k]!); rows++; seen.add(row.map(q => q.who).join());
      expect(row.length, name).toBeGreaterThan(t.kinder ? 2 : 1); expect(row.length).toBeLessThan(4); for (const q of row) expect(q).toMatchObject(BAND[q.who!]);
      if (t.kinder) expect(row.map(q => q.who)).toEqual(['flute', 'drum', 'tuba']);
      for (let k = 0; k < row.length - 1; k++) expect((row[k + 1]!.x - row[k]!.x - row[k]!.w) / street.speed(t.x), name).toBeGreaterThan(1.19);
    });
    expect(rows).toBeGreaterThan(3); expect(seen.size).toBeGreaterThan(1);
  });
  it('they march, are heard once, and look up after whoever goes over; whoever does not falls', () => {
    const save = createProgress(), g = empty(2580, save), b = g.run.body, list = [9, 15, 23].map((x, i) => { const q = lay(g, 'band', x); q.who = (['flute', 'drum', 'tuba'] as const)[i]!; ({ w: q.w, hi: q.hi } = BAND[q.who]); return q; }), x = list[0]!.x;
    const events = pass(g, 0.8); expect(list[0]!.x).toBeLessThan(x - 0.5); expect(events.some(e => e.type === 'joggerHi')).toBe(false); expect(g.view().obstacles.map(o => o.f!.who)).toEqual(['flute', 'drum', 'tuba']);
    const bot = createBot(g, PERFECT, 3); const more = until(g, () => { bot.play(); return !!g.run.fallen || b.x > list[2]!.x + 1.2; }, 8); expect(g.run.fallen).toBeUndefined(); expect(things([...events, ...more], 'band')).toEqual(['plays']); expect(g.view().obstacles.at(-1)!.f!.awe).toBe(1); expect(save.met).toContain('band');
    const walk = empty(2580), q = lay(walk, 'band', 4); walk.run.touched = true; until(walk, () => !!walk.run.fallen, 3); expect(walk.run.fallen).toMatchObject({ by: 'band', kind: 'trip' }); expect(q.passed).toBe(false);
  });
});

describe('the fountain', () => {
  const scene = (beat: number, ahead = 8) => { const g = empty(2920), q = lay(g, 'fountain', ahead); q.beat = beat; return { g, b: g.run.body, q }; };
  it('its frogs spit one after another, and fill their cheeks 0.75 s before', () => {
    const { g, q } = scene(0); until(g, () => q.caught !== undefined, 2); expect(q.x - g.run.body.x - BODY.half).toBeCloseTo(FOUNTAIN.wakes, 1);
    for (const i of [0, 1, 2]) { expect(spits(i, 0, i * FOUNTAIN.every + 0.01)).toBe(true); expect(spits(i, 0, i * FOUNTAIN.every + FOUNTAIN.on + 0.01)).toBe(false); expect(spits(i, 0, i * FOUNTAIN.every + 2.71)).toBe(true); }
    pass(g, 0.6); let jets = g.view().obstacles[0]!.f!.jets!; expect(jets[0]).toBe(0); expect(jets[1]).toBeGreaterThan(0.05); expect(jets[1]).toBeLessThanOrEqual(0.2); pass(g, 0.5); jets = g.view().obstacles[0]!.f!.jets!; expect(jets[1]).toBeGreaterThan(0.4); // it is in the way now
  });
  it('a jet stops him only while it is there, and lower than a metre', () => {
    let through = 0, wet = 0; for (let k = 0; k < 12; k++) { const { g, b, q } = scene(k * 2.7 / 12); until(g, () => !!g.run.fallen || b.x > q.x + q.w + 0.5, 4); if (g.run.fallen) { wet++; expect(g.run.fallen).toMatchObject({ by: 'fountain', kind: 'trip' }); expect(FOUNTAIN.at.some(at => Math.abs(b.x - q.x - at) < 0.45)).toBe(true); } else { through++; expect(g.run.nears).toEqual([]); } }
    expect(through).toBeGreaterThan(1); expect(wet).toBeGreaterThan(3);
  });
  it('at every moment at which its round can begin a perfect player gets past it, sometimes by doing nothing', () => {
    let walked = 0, hopped = 0; for (let k = 0; k < FOUNTAIN.beats; k++) for (const ahead of [12, 13.5]) { const { g, b, q } = scene(k * 2.7 / FOUNTAIN.beats, ahead), bot = createBot(g, PERFECT, 3); let n = 0; until(g, () => { bot.play(); for (const e of g.drainEvents()) if (e.type === 'hic') n++; return !!g.run.fallen || b.x > q.x + q.w + 1; }, 6); expect(g.run.fallen, `beat ${k}`).toBeUndefined(); if (n) hopped++; else walked++; }
    expect(walked).toBeGreaterThan(0); expect(hopped).toBeGreaterThan(2);
  });
});

describe('the bouncy castle', () => {
  const scene = (ahead = 3) => { const save = createProgress(), g = empty(2620, save); return { g, b: g.run.body, q: lay(g, 'castle', ahead), save }; };
  /** Every time he is down on it: where, and how high he is thrown from there. */
  const cross = (s: ReturnType<typeof scene>, tap: (hits: number, airT: number) => boolean = () => false) => {
    const { g, b, q } = s, down: number[] = [], tops: number[] = [], events = until(g, () => { const c = b.castle; if (c && c.hits !== down.length) { down.push(b.x - q.x); tops.push(0); } if (tops.length) tops[tops.length - 1] = Math.max(tops.at(-1)!, b.y); if (c && !c.out && tap(c.hits, b.airFor - b.airT)) { g.press(); g.release(); } return b.x > q.x + 1 && !b.flying; }, 8);
    return { down, tops, events, x: b.x - q.x };
  };
  it('has everybody who gets there, and throws him over three spots and out; no hiccup comes out of him on it', () => {
    const s = scene(); s.b.clock = ownEvery(2620) - 1.4; const { down, tops, events, x } = cross(s); expect(down.map(d => Math.round(d * 10) / 10)).toEqual([0, 0.9, 1.8, 2.7]); expect(tops[1]).toBeCloseTo(CASTLE.floor + CASTLE.low, 1); expect(tops[3]).toBeCloseTo(CASTLE.floor + CASTLE.out, 1);
    expect(hics(events)).toEqual([]); expect(things(events, 'castle')).toEqual(['bounce', 'bounce', 'bounce', 'out']); expect(x).toBeGreaterThan(s.q.w + 1); expect(s.save.met).toContain('castle'); expect(s.g.run.fallen).toBeUndefined(); expect(s.b.castle).toBeUndefined();
    expect(hics(pass(s.g, ownEvery(2620) - 0.1))).toEqual([]); expect(texts(s.g)).toContain('note.castle');
  });
  it('every tap as he lands makes it higher, and the way out longer; a tap at the wrong moment does nothing', () => {
    const plain = cross(scene()), taps = cross(scene(), (n, left) => n < 4 && left < 0.1 && left > 0.09), high = taps.tops; expect(high[1]! - plain.tops[1]!).toBeCloseTo(CASTLE.more, 1); expect(high[2]! - high[1]!).toBeCloseTo(CASTLE.more, 1); expect(taps.x).toBeGreaterThan(plain.x + 1); expect(things(taps.events, 'castle').at(-1)).toBe('high');
    const early = cross(scene(), (_, left) => left > 0.3 && left < 0.32); expect(early.tops[2]).toBeCloseTo(plain.tops[2]!, 1); expect(taps.events.some(e => e.type === 'holdStart')).toBe(false);
  });
  it('has him from the air too, whatever he had in him; and shows which star is next', () => {
    const { g, b, q } = scene(1.5); hold(g, 0.1); g.press(); const events = until(g, () => !!b.castle, 2); expect(b.holding).toBe(false); expect(b.x).toBeGreaterThan(q.x); events.push(...until(g, () => b.castle?.hits === 2, 2)); g.release();
    expect(g.view().obstacles[0]!.f).toMatchObject({ done: 1 }); expect(g.view().obstacles[0]!.f!.press).toBeGreaterThan(0.7); events.push(...until(g, () => !b.flying, 4)); expect(hics(events)).toEqual([]); expect(g.run.fallen).toBeUndefined();
  });
});

describe('the pillow fight', () => {
  const scene = (ahead = 3) => { const save = createProgress(), g = empty(2720, save); return { g, b: g.run.body, q: lay(g, 'feather', ahead), save }; };
  it('a feather finds his nose, and he hiccups three times running, small ones', () => {
    const { g, b, q, save } = scene(), before = until(g, () => q.caught !== undefined, 3); expect(b.x - q.x).toBeCloseTo(FEATHER.at, 1); expect(things(before, 'feather')).toEqual(['tickles']); expect(save.met).toContain('feather'); expect(g.view().obstacles[0]!.f).toMatchObject({ tickle: 1 });
    let top = 0; const events = pass(g, 3 * airTime(FEATHER.high) + 0.1, () => { top = Math.max(top, b.y); }); expect(hics(events)).toHaveLength(3); expect(events.filter(e => e.type === 'land')).toHaveLength(3); expect(top).toBeCloseTo(FEATHER.high, 1); expect(hics(pass(g, 1.5))).toEqual([]); expect(g.run.fallen).toBeUndefined();
  });
  it('waits for his feet if he is in the air; whoever holds it in has none, and a touch swallows the rest', () => {
    const air = scene(1.5); hold(air.g, 0.1); until(air.g, () => air.q.caught !== undefined, 2); expect(air.b.flying).toBe(true); expect(hics(pass(air.g, 2))).toHaveLength(3);
    const held = scene(1.5); held.g.press(); const events = until(held.g, () => held.q.caught !== undefined, 1); expect(things(events, 'feather')).toEqual(['held']); expect(hics(pass(held.g, 0.4))).toEqual([]); expect(hics([...(held.g.release(), held.g.drainEvents()), ...pass(held.g, 2)])).toHaveLength(1);
    const swallowed = scene(1); until(swallowed.g, () => swallowed.q.caught !== undefined, 2); pass(swallowed.g, 0.5); expect(swallowed.b.ticks).toBe(1); swallowed.g.press(); expect(hics(pass(swallowed.g, 1))).toEqual([]);
  });
  it('the x says where, and the way-finder knows all three of them', () => {
    const { g, b, q } = scene(3); until(g, () => q.x - b.x < 0.5, 2); const x = g.view().marks.find(m => m.kind === 'x')!.x; expect(Math.abs(x - q.x - FEATHER.at)).toBeLessThan(0.1);
    let n = 0; for (const { s } of stretches()) for (let f: Foothold | undefined = s.ways[0]; f?.before; f = f.before) if (f.hop.height === FEATHER.high && f.forced) n++;
    expect(n).toBeGreaterThan(5); expect(n % 3).toBe(0);
  });
});

describe('the revolving door', () => {
  const scene = (ahead = 3) => { const save = createProgress(), g = empty(2820, save); return { g, b: g.run.body, q: lay(g, 'revolving', ahead), save }; };
  const at = (s: ReturnType<typeof scene>, x: number): GameEvent[] => until(s.g, () => s.b.x >= s.q.x + x, 6);
  it('takes 1.6 s to go through; one tap while the arrow is lit, and he is out at the far side, rested', () => {
    const s = scene(), { g, b, q, save } = s, events = at(s, 0.01), t = g.run.t; b.clock = 1.9; expect(things(events, 'revolving')).toEqual(['in']); expect(save.met).toContain('revolving'); expect(g.view().obstacles[0]!.f).toMatchObject({ in: true, far: 0 }); expect(g.view().hik.due).toBeUndefined();
    at(s, 1); expect(g.view().obstacles[0]!.f!.far).toBe(1); g.press(); g.release(); const out = at(s, q.w); expect(g.run.t - t).toBeCloseTo(REVOLVE.turns, 1); expect(things(out, 'revolving')).toEqual(['out']); expect(hics(out)).toEqual([]); expect(out.some(e => e.type === 'holdStart')).toBe(false);
    expect(g.view().obstacles[0]!.f).toMatchObject({ in: false, wrong: false }); const v = b.x; pass(g, 0.5); expect((b.x - v) / 0.5).toBeCloseTo(walkSpeed(2820), 1); expect(hics(pass(g, ownEvery(2820) - 0.6))).toEqual([]); expect(g.run.fallen).toBeUndefined();
  });
  it('no tap, or one at the wrong moment, puts him back 5 m; the third time it lets him through by itself', () => {
    const s = scene(), { g, b, q } = s; at(s, 0.3); g.press(); g.release(); const wrong = pass(g, 0.02); expect(things(wrong, 'revolving')).toEqual(['back']); expect(g.view().obstacles[0]!.f).toMatchObject({ wrong: true, in: false }); const x = b.spun!.from;
    until(g, () => !b.spun, 1); expect(b.x).toBeCloseTo(x - REVOLVE.back, 1); expect(b.flying).toBe(false); expect(b.y).toBe(0);
    const again = until(g, () => b.x > q.x + q.w + 0.5, 12); expect(things(again, 'revolving')).toEqual(['in', 'back', 'in', 'out']); expect(g.run.fallen).toBeUndefined();
  });
  it('two of them within sight of each other are two doors', () => {
    const s = scene(), far = lay(s.g, 'revolving', 14); at(s, 1); s.g.press(); s.g.release(); const events = until(s.g, () => s.b.x > s.q.x + 4, 4); expect(things(events, 'revolving')).toEqual(['out']); expect(far.tries).toBeUndefined();
  });
  it('nothing stands in the metres that he is put back, and a bot with a human thumb gets through', () => {
    let doors = 0; for (const { s, name } of stretches()) s.things.forEach((t, i) => { const last = s.things[i - 1]; if (t.id !== 'revolving') return; doors++; if (last) expect(t.x - last.x - last.w, name).toBeGreaterThan(REVOLVE.back); }); expect(doors).toBeGreaterThan(3);
    for (let k = 0; k < 6; k++) { const { g, b, q } = scene(7), bot = createBot(g, PRACTISED, k + 1); b.clock = k * 0.33; let back = 0; until(g, () => { bot.play(); for (const e of g.drainEvents()) if (e.type === 'thing' && e.what === 'back') back++; return b.x > q.x + q.w + 1; }, 12); expect(back, `${k}`).toBe(0); expect(g.run.fallen).toBeUndefined(); }
  });
});

describe('the spring shoes', () => {
  const scene = (ahead = 2) => { const save = createProgress(), g = empty(2920, save); return { g, b: g.run.body, q: lay(g, 'springs', ahead), save }; };
  it('are on his feet when he gets there, in the air too, and every landing bounces once more', () => {
    const { g, b, q, save } = scene(), events = until(g, () => !!b.springs, 2); expect(b.x + BODY.half).toBeCloseTo(q.x, 1); expect(things(events, 'springs')).toEqual(['on']); expect(save.met).toContain('springs'); expect(g.view().hik.springs!.left).toBeCloseTo(SPRINGS.lasts, 1); expect(g.view().obstacles[0]!.gone).toBe(true);
    let top = 0; hold(g, 0.1); const first = until(g, () => !!b.sprung, 1); expect(hics(first)).toEqual([]); const second = [...pass(g, 0.02), ...until(g, () => { top = Math.max(top, b.y); return !b.flying; }, 1)]; expect(top).toBeCloseTo(SPRINGS.high, 1); expect(hics(second)).toEqual([]); expect(second.filter(e => e.type === 'land')).toHaveLength(1);
    b.clock = -9; expect(b.flying).toBe(false); pass(g, 0.5); expect(b.flying).toBe(false); expect(texts(g)).toContain('note.springs'); // once, and no more
    const air = scene(1.5); hold(air.g, 0.1); until(air.g, () => !!air.b.springs, 1); expect(air.b.flying).toBe(true); until(air.g, () => !!air.b.sprung, 1);
  });
  it('for five seconds; what he let go in the air comes out before the bounce, and a finger may come down in it', () => {
    const { g, b } = scene(1); until(g, () => !!b.springs, 2); pass(g, SPRINGS.lasts - 0.05); expect(b.springs).toBeGreaterThan(0); pass(g, 0.1); expect(b.springs).toBeUndefined(); b.clock = -9; hold(g, 0.1); pass(g, airTime(0.8) + 0.05); expect(b.flying).toBe(false);
    const quick = scene(1); until(quick.g, () => !!quick.b.springs, 2); hold(quick.g, 0.1); pass(quick.g, 0.1); quick.g.press(); pass(quick.g, 0.2); quick.g.release(); const out = until(quick.g, () => !!quick.b.sprung, 3); expect(hics(out)).toMatchObject([{ how: 'let' }]);
    const load = scene(1); until(load.g, () => !!load.b.springs, 2); hold(load.g, 0.1); until(load.g, () => !!load.b.sprung, 2); load.g.press(); until(load.g, () => !load.b.flying, 1); expect(load.b.holding).toBe(true); expect(load.b.hold).toBeGreaterThan(0.3);
  });
  it('are what he blames, and the o says where the second hop ends', () => {
    const { g, b } = scene(1); until(g, () => !!b.springs, 2); g.press(); pass(g, 0.2); const o = g.view().marks.find(m => m.kind === 'o')!.x; g.release(); until(g, () => !!b.sprung, 2); until(g, () => !b.flying, 1); expect(Math.abs(b.x - o)).toBeLessThan(0.1);
    lay(g, 'bin', 1); until(g, () => !!g.run.fallen, 2); expect(texts(g).filter(k => k.startsWith('fall.'))).toEqual([expect.stringMatching(/^fall\.springs\.[123]$/)]);
  });
  it('while he has them on there are only plain things in the street, one at a time, and the way counts both hops', () => {
    let shoes = 0, two = 0; for (const { street, s, name } of stretches()) for (const q of s.things) if (q.id === 'springs') {
      shoes++; const v = street.speed(q.x), end = q.x + SPRINGS.lasts * v; expect(end, name).toBeLessThan(s.door - 8); for (const t of s.things) if (t.x > q.x && t.x < end) expect(SPRINGS.with, `${t.id}, ${name}`).toContain(t.id); for (const z of s.zones) expect(z.from > end || z.to < q.x, name).toBe(true);
      for (let f: Foothold | undefined = s.ways[0]; f?.before; f = f.before) if (f.bounce) two++;
    }
    expect(shoes).toBeGreaterThan(1); expect(two).toBeGreaterThan(1);
  });
  it('and a perfect player gets on with them', () => {
    for (let k = 0; k < 5; k++) { const { g, b } = scene(6), bot = createBot(g, PERFECT, 3); b.clock = k * 0.4; const list = (['bin', 'lamp', 'crossout', 'barrier'] as const).map((id, i) => lay(g, id, 16 + i * 9.5 + k * 0.5)); until(g, () => { bot.play(); return !!g.run.fallen || b.x > list.at(-1)!.x + 2; }, 16); expect(g.run.fallen, `${k}`).toBeUndefined(); expect(g.run.gags).toEqual([]); }
  });
});
void airTime;
