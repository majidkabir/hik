// Band F of the further things, from 2500 m: the rules of each, and the proof of the stretches in which they stand. Who meets what and where, for all further things at once, is in further.test.ts.
// A street is made from his own front door on, and these things begin 2500 m from it: so here single stretches are made, between two doors far out (stretchAt), and not whole streets.
import { describe, expect, it } from 'vitest';
import type { GameEvent, ObstacleId } from '../src/contract';
import { translate } from '../src/content/strings';
import { beltOf } from '../src/core/belts';
import { createBot, PERFECT } from '../src/core/bot';
import { wake, type Live } from '../src/core/live';
import { airTime, ownEvery, spotAt, walkSpeed } from '../src/core/physics';
import { createRandom } from '../src/core/random';
import { createProgress } from '../src/core/run';
import type { Street } from '../src/core/street';
import { buildStretch, type Stretch } from '../src/core/stretch';
import { speedAt } from '../src/core/belts';
import { runs } from '../src/core/things';
import { BAND_F, BODY, FRESH, FRESH_IDS, HARMLESS, HOUSE, LATER, NEW, PROOF, STEP, WALKWAY } from '../src/core/tuning';
import type { Foothold } from '../src/core/way';
import { emptyStreet, hics, hold, pass, put, until } from './play';

type Game = ReturnType<typeof emptyStreet>;
const things = (events: GameEvent[], id: string): string[] => events.flatMap(e => (e.type === 'thing' && e.id === id ? [e.what] : []));
const texts = (g: Game): string[] => g.view().texts.map(t => t.key);
/** A street with nothing on it and nothing drunk about it, somewhere in band F, and no hiccup of his own. */
const empty = (dist = 2700, save = createProgress()): Game => { const g = emptyStreet(dist, { save }); for (const x of [dist, dist + 120]) g.run.street.at(x).zones.length = 0; g.run.touched = true; g.run.body.clock = -9; return g; };
/** Puts a thing `ahead` metres in front of his toes, and tells the street about it. */
const lay = (g: Game, id: ObstacleId, ahead: number): Live => { const q = put(g, id, g.run.body.x + BODY.half + ahead), belt = beltOf(q), s = g.run.street.at(g.run.body.x); if (belt) (s.belts ??= []).push(belt); return q; };

/** One stretch between two doors, `from` metres from home. met: a save that knows all of it; otherwise he has met everything but band F. */
export function stretchAt(seed: number, from: number, met: boolean): { street: Street; s: Stretch } {
  const ends = LATER.ends, spot = spotAt(from, ends, n => ([1, 2, 3, 4, 5] as const).map((_, i) => ((i + n + seed) % 5 + 1) as 1 | 2 | 3 | 4 | 5)), others = FRESH_IDS.filter(id => !BAND_F.includes(id));
  const work = buildStretch(spot, spot.from + HOUSE.landing, createRandom(seed * 977 + from), { firstRun: false, later: true, rows: true, nextBoo: 1e9, said: [], stood: met ? [...others, ...others] : [], known: met ? FRESH_IDS : others, kinder: met ? [] : [...BAND_F] });
  let made = work.next(); while (!made.done) made = work.next();
  const s = made.value;
  return { s, street: { head: LATER.head, spot: () => spot, at: () => s, prepare: () => {}, ready: () => true, speed: x => speedAt(s.belts ?? [], x, walkSpeed(x)), lean: () => 0, ground: () => 0 } };
}
/** All of them in which something of band F stands, on a street that has nothing drunk about it there. Made once: they take a while. */
const all: { street: Street; s: Stretch; name: string }[] = [];
function stretches(): typeof all {
  if (all.length) return all;
  for (let seed = 1; seed <= 24; seed++) for (const met of [true, false]) for (const at of [2545, 2645, 2750, 2850, 3045, 3250]) {
    const { street, s } = stretchAt(seed, at, met); if (!s.zones.length && s.things.some(t => BAND_F.includes(t.id))) all.push({ street, s, name: `seed ${seed}, ${s.from} m, ${met ? 'met' : 'new'}` });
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
    for (const id of BAND_F) for (const how of ['met', 'new']) expect(seen(id, how), `${id}, ${how}`).toBeGreaterThan(1);
    for (const { s, name } of stretches()) for (const t of s.things) if (BAND_F.includes(t.id)) expect(t.x, `${t.id}, ${name}`).toBeGreaterThanOrEqual(FRESH[t.id]!.from - (name.endsWith('met') ? NEW.sooner : 0));
  });
  it('the way that was found is walked on the real game, and he does not fall', () => {
    for (const { street, s, name } of stretches()) { const fell = replay(street, s, s.ways[0]!); if (fell) expect.fail(`${name}: ${fell}`); }
  });
  it('and every release in it may be 0.04 s early or late', () => {
    const OFF = PROOF.margin - STEP;
    for (const { street, s, name } of stretches()) for (let f: Foothold | undefined = s.ways[0]; f?.before; f = f.before) if (!f.own && f.lid === undefined) for (const off of [-OFF, OFF]) { const fell = replay(street, s, f, off); if (fell) expect.fail(`${name}, release at ${f.hop.t.toFixed(2)} s, ${off.toFixed(2)}: ${fell}`); }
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
void airTime;
