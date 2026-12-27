// Band C (1500 to 1730 m, things-100.md 31 to 38): the rules of each. Who meets what and where, and the save, are in further.test.ts for all of them at once; here each street out there is proved again.
import { describe, expect, it } from 'vitest';
import type { GameEvent } from '../src/contract';
import { createProgress } from '../src/core/run';
import { topOf } from '../src/core/body';
import { airTime } from '../src/core/physics';
import { translate } from '../src/content/strings';
import { ALARM, BODY, FRESH, FRESH_IDS, HIC, PROOF, STEP } from '../src/core/tuning';
import { createStreet, type Street } from '../src/core/street';
import type { Stretch } from '../src/core/stretch';
import { wake } from '../src/core/live';
import type { Foothold } from '../src/core/way';
import { createBot, PERFECT } from '../src/core/bot';
import { emptyStreet, hics, hold, pass, put, until } from './play';

export const BAND_C = ['alarm'] as const;
/** A street with nothing on it and nothing drunk about it, somewhere in band C. */
const street = (dist: number, save = createProgress()) => { const g = emptyStreet(dist, { save }); for (const x of [dist, dist + 120]) g.run.street.at(x).zones.length = 0; g.run.touched = true; return g; };
const things = (events: GameEvent[], id: string): string[] => events.flatMap(e => (e.type === 'thing' && e.id === id ? [e.what] : []));
const texts = (g: ReturnType<typeof emptyStreet>): string[] => g.view().texts.map(t => t.key);
/** Streets for a save that knows it all, made once, and only the part of them that is out here. */
const made = new Map<number, Street>(), FROM = 1300, TO = 2000;
const known = (seed: number): Street => { if (!made.has(seed)) made.set(seed, createStreet(seed, { later: true, rows: true, known: FRESH_IDS })); return made.get(seed)!; };
const stretches = function* (st: Street): Generator<Stretch> { for (let x = FROM; x < TO; x = st.at(x).door) yield st.at(x); };
/** The touches of the way that the generator found, played on the real game; the last release may be `off` seconds early or late (as further.test.ts does it). */
function replay(st: Street, { start: from, things: list, treats }: Stretch, way: Foothold, off = 0): string | undefined {
  const g = emptyStreet(5), { run } = g, plan: { press: number; release: number }[] = [];
  for (let f: Foothold | undefined = way; f?.before; f = f.before) if (!f.own) plan.unshift({ press: f.press, release: f.hop.t });
  if (off && plan.length) plan[plan.length - 1]!.release += off;
  run.street = st; run.live = list.map(wake); run.touched = true;
  for (const t of [...list, ...treats]) run.seen.add(t.key);
  Object.assign(run.body, { x: from, clock: 0, sinceLand: 0 });
  const start = run.t, end = off ? way.hop.t + airTime(way.hop.height) / 2 : Math.max(way.land + 4, (Math.max(...list.map(t => t.x + t.w), from) - from) / st.speed(from) * 1.15 + 1), goal = list.length ? Math.max(...list.map(t => t.x + t.w - (t.id === 'jogger' ? 6 : 0))) + BODY.half : from;
  for (let down = false; run.t - start < end && !run.fallen; g.step()) {
    const t = run.t - start, next = plan[0];
    if (next && !down && t >= next.press) { g.press(); down = true; }
    if (next && down && t >= next.release) { g.release(); down = false; plan.shift(); }
    if (!off && !next && run.body.x > goal) return undefined;
  }
  if (run.gags.length) return `${run.gags[0]} at ${run.body.x.toFixed(1)} m`;
  if (run.fallen) return `${run.fallen.by} at ${run.body.x.toFixed(1)} m`;
  return off ? undefined : `stopped at ${run.body.x.toFixed(1)} m, before ${goal.toFixed(1)} m`;
}

describe('band C: words, and where each first stands', () => {
  it.each(BAND_C)('%s has three excuses, a note and a name in every language, and is met beyond 1500 m', id => {
    for (const lang of ['en', 'da', 'fa'] as const) for (const key of [`fall.${id}.1`, `fall.${id}.2`, `fall.${id}.3`, `note.${id}`, `name.${id}`]) { const text = translate(lang, key); expect(text, key).not.toBe(key); expect(text.length, key).toBeGreaterThan(2); }
    expect(FRESH[id], id).toBeDefined(); expect(FRESH[id]!.from).toBeGreaterThanOrEqual(1500);
  });
});

describe('band C: every street out there is proved', () => {
  it('six streets from 1300 to 2000 m for a save that knows it all: each thing of band C stands there, and the way that was found is walked on the real game', () => {
    const seen = new Set<string>();
    for (let seed = 1; seed <= 6; seed++) { const st = known(seed); for (const s of stretches(st)) { for (const t of s.things) seen.add(t.id); if (s.things.some(t => (BAND_C as readonly string[]).includes(t.id))) { const fell = replay(st, s, s.ways[0]!); if (fell) expect.fail(`seed ${seed}, ${s.from} m: ${fell}`); } } }
    for (const id of BAND_C) expect([...seen], id).toContain(id);
  });
  it('and every release in it may be 0.04 s early or late', () => {
    const OFF = PROOF.margin - STEP;
    for (let seed = 1; seed <= 3; seed++) { const st = known(seed); for (const s of stretches(st)) if (s.things.some(t => (BAND_C as readonly string[]).includes(t.id))) for (let f: Foothold | undefined = s.ways[0]; f?.before; f = f.before) if (!f.own && f.lid === undefined) for (const off of [-OFF, OFF]) { const fell = replay(st, s, f, off); if (fell) expect.fail(`seed ${seed}, ${s.from} m, release at ${f.hop.t.toFixed(2)} s: ${fell}`); } }
  });
});

describe('the car with an alarm', () => {
  const scene = (ahead = 3, dist = 1580) => { const save = createProgress(), g = street(dist, save), b = g.run.body, q = put(g, 'alarm', b.x + BODY.half + ahead); b.clock = -9; return { g, b, q, save }; };
  const loud = (g: ReturnType<typeof street>, held = 0.6): GameEvent[] => [...hold(g, held), ...pass(g, 0.03)];
  it('is set off by a loud hic less than 4 m in front of it, and for 4 s his own hiccups are twice as high', () => {
    const { g, b, save } = scene(), events = loud(g); expect(things(events, 'alarm')).toEqual(['off']); expect(b.loud).toBeCloseTo(ALARM.lasts, 1); expect(save.met).toContain('alarm'); expect(g.view().obstacles[0]).toMatchObject({ id: 'alarm', act: 1 }); expect(g.view().hik.loud).toBeGreaterThan(3);
    until(g, () => !b.flying, 2); b.clock = 9; const own = until(g, () => b.flying, 1); expect(hics(own)).toMatchObject([{ how: 'own' }]); expect(topOf(b)).toBeCloseTo(HIC.low * ALARM.times, 2); // his own, and twice as high
    until(g, () => !b.flying, 2); hold(g, 0.1); expect(topOf(b)).toBeCloseTo(HIC.low, 2); // what he lets go himself is as it always is
    b.clock = -9; const over = until(g, () => !b.loud, 5); expect(things(over, 'alarm')).toEqual(['over']); expect(g.run.t).toBeGreaterThan(3.9); expect(texts(g)).toContain('note.alarm'); expect(g.run.fallen).toBeUndefined();
    until(g, () => !b.flying, 2); b.clock = 9; until(g, () => b.flying, 1); expect(topOf(b)).toBeCloseTo(HIC.low, 2); // and it is sorry
  });
  it('sleeps through a small one, through a loud one further away, and through one from beside it', () => {
    const small = scene(), a = loud(small.g, 0.2); expect(things(a, 'alarm')).toEqual([]); expect(small.b.loud).toBeUndefined();
    const far = scene(7.5), c = loud(far.g); expect(things(c, 'alarm')).toEqual([]); expect(far.b.loud).toBeUndefined();
    const beside = scene(0.5); pass(beside.g, 0.3); const d = loud(beside.g); expect(things(d, 'alarm')).toEqual([]);
  });
  it('is in nobody\'s way; a fall while it is going is its fault', () => {
    const { g, b, q } = scene(); until(g, () => b.x > q.x + q.w + 1, 3); expect(g.run.fallen).toBeUndefined(); expect(g.run.nears).toEqual([]);
    const next = scene(); loud(next.g); pass(next.g, 3.3); put(next.g, 'bin', next.b.x + 1.5); until(next.g, () => !!next.g.run.fallen, 3); expect(texts(next.g).filter(k => k.startsWith('fall.'))).toEqual([expect.stringMatching(/^fall\.alarm\.[123]$/)]);
  });
  it('is passed quietly by whoever plays perfectly: with a bin right behind it, nothing loud where it can hear', () => {
    for (let k = 0; k < 8; k++) { const { g, b, q } = scene(7), bot = createBot(g, PERFECT, 3); put(g, 'bin', q.x + q.w + 0.4 + k * 0.3); b.clock = 2.0 - k * 0.25; until(g, () => { bot.play(); return !!g.run.fallen || b.x > q.x + q.w + 4; }, 8); expect(g.run.fallen, `bin ${k}`).toBeUndefined(); expect(q.caught, `bin ${k}`).toBeUndefined(); }
  });
});
