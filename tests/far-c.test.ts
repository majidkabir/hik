// Band C (1500 to 1730 m, things-100.md 31 to 38): the rules of each. Who meets what and where, and the save, are in further.test.ts for all of them at once; here each street out there is proved again.
import { describe, expect, it } from 'vitest';
import type { GameEvent } from '../src/contract';
import { createProgress } from '../src/core/run';
import { topOf } from '../src/core/body';
import { airTime } from '../src/core/physics';
import { translate } from '../src/content/strings';
import { ALARM, BAGS, BALL, BALLOONS, BODY, BOOM, FRESH, FRESH_IDS, HIC, PROOF, SCAFFOLD, STEP, TRAMPOLINE, UNDERPASS } from '../src/core/tuning';
import { createStreet, type Street } from '../src/core/street';
import type { Stretch } from '../src/core/stretch';
import { wake } from '../src/core/live';
import type { Foothold } from '../src/core/way';
import { createBot, PERFECT } from '../src/core/bot';
import { emptyStreet, hics, hold, pass, put, until } from './play';

export const BAND_C = ['alarm', 'beachball', 'boom', 'trampoline', 'balloons', 'underpass', 'bags', 'scaffold'] as const;
/** A street with nothing on it and nothing drunk about it, somewhere in band C. */
const street = (dist: number, save = createProgress()) => { const g = emptyStreet(dist, { save }); for (const x of [dist, dist + 120]) g.run.street.at(x).zones.length = 0; g.run.touched = true; return g; };
const things = (events: GameEvent[], id: string): string[] => events.flatMap(e => (e.type === 'thing' && e.id === id ? [e.what] : []));
const texts = (g: ReturnType<typeof emptyStreet>): string[] => g.view().texts.map(t => t.key);
/** Streets for a save that knows it all, made once, and only the part of them that is out here. */
const made = new Map<number, Street>(), FROM = 1300, TO = 2000;
const known = (seed: number): Street => { if (!made.has(seed)) made.set(seed, createStreet(seed, { later: true, rows: true, known: FRESH_IDS })); return made.get(seed)!; };
const stretches = function* (st: Street, to = TO): Generator<Stretch> { for (let x = FROM; x < to; x = st.at(x).door) yield st.at(x); };
/** The touches of the way that the generator found, played on the real game; the last release may be `off` seconds early or late (as further.test.ts does it). */
function replay(st: Street, { start: from, things: list, treats }: Stretch, way: Foothold, off = 0): string | undefined {
  const g = emptyStreet(5), { run } = g, plan: { press: number; release: number }[] = [];
  for (let f: Foothold | undefined = way; f?.before; f = f.before) if (!f.own) plan.unshift({ press: f.press, release: f.hop.t - (f.hop.late ?? 0) });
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
  /** Half of them for a save that knows it all, half for one that meets all of band C now, one after the other. */
  const both = (seed: number): Street => { if (seed % 2) return known(seed); if (!made.has(seed)) made.set(seed, createStreet(seed, { later: true, rows: true, known: FRESH_IDS.filter(id => !(BAND_C as readonly string[]).includes(id)), kinder: [...BAND_C] })); return made.get(seed)!; };
  it('eight streets from 1300 to 2000 m: each thing of band C stands there, and the way that was found is walked on the real game', () => {
    const seen = new Set<string>();
    for (let seed = 1; seed <= 8; seed++) { const st = both(seed); for (const s of stretches(st, seed % 2 ? TO : 2400)) { for (const t of s.things) seen.add(t.id); if (s.things.some(t => (BAND_C as readonly string[]).includes(t.id))) { const fell = replay(st, s, s.ways[0]!); if (fell) expect.fail(`seed ${seed}, ${s.from} m: ${fell}`); } } }
    for (const id of BAND_C) expect([...seen], id).toContain(id);
  });
  it('and every release in it may be 0.04 s early or late', () => {
    const OFF = PROOF.margin - STEP;
    for (let seed = 1; seed <= 4; seed++) { const st = both(seed); for (const s of stretches(st)) if (s.things.some(t => (BAND_C as readonly string[]).includes(t.id))) for (let f: Foothold | undefined = s.ways[0]; f?.before; f = f.before) if (!f.own && f.lid === undefined) for (const off of [-OFF, OFF]) { const fell = replay(st, s, f, off); if (fell) expect.fail(`seed ${seed}, ${s.from} m, release at ${f.hop.t.toFixed(2)} s: ${fell}`); } }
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
    for (let k = 0; k < 8; k += 2) { const { g, b, q } = scene(7), bot = createBot(g, PERFECT, 3); put(g, 'bin', q.x + q.w + 0.4 + k * 0.3); b.clock = 2.0 - k * 0.25; until(g, () => { bot.play(); return !!g.run.fallen || b.x > q.x + q.w + 4; }, 8); expect(g.run.fallen, `bin ${k}`).toBeUndefined(); expect(q.caught, `bin ${k}`).toBeUndefined(); }
  });
});

describe('the beach ball', () => {
  const scene = (tall: boolean, ahead = 9.5, dist = 1640) => { const save = createProgress(), g = street(dist, save), b = g.run.body, q = put(g, 'beachball', b.x + BODY.half + ahead); q.tall = tall; b.clock = -9; return { g, b, q, save }; };
  it('comes at him in bounces, high and low in turn, and lands with a sound', () => {
    const { g, q } = scene(true), tops: number[] = []; let was = 0, up = false; const events = pass(g, 1.9, () => { if (up && q.y < was) tops.push(was); up = q.y > was; was = q.y; });
    const seen = tops.slice(-3).map(y => Math.round(y * 100) / 100); expect(seen.length).toBeGreaterThanOrEqual(2); for (const [i, y] of seen.entries()) { expect([BALL.high, BALL.low]).toContain(y); if (i) expect(y).not.toBe(seen[i - 1]); }
    expect(things(events, 'beachball').filter(w => w === 'land').length).toBeGreaterThanOrEqual(2);
  });
  it('up in a high bounce when it gets to him, it goes over whoever stays on his feet; and whoever hops well meets it', () => {
    const { g, b, q, save } = scene(true); until(g, () => b.x > q.x + 2, 6); expect(g.run.fallen).toBeUndefined(); expect(g.view().hik.hatOff).toBe(0); expect(save.met).toContain('beachball');
    const up = scene(true); until(up.g, () => up.q.x - up.b.x < 2.6, 6); hold(up.g, 0.35); until(up.g, () => !!up.g.run.fallen, 1); expect(up.g.run.fallen).toMatchObject({ by: 'beachball', kind: 'bonk' });
  });
  it('low, it is hopped; and whoever walks into it has an excuse of his own', () => {
    const { g } = scene(false); until(g, () => !!g.run.fallen, 6); expect(g.run.fallen!.by).toBe('beachball'); expect(texts(g).filter(k => k.startsWith('fall.'))).toEqual([expect.stringMatching(/^fall\.beachball\.[123]$/)]);
    for (const tall of [false, true]) for (let k = 0; k < 8; k += 2) { const { g: h, b, q } = scene(tall, 12), bot = createBot(h, PERFECT, 3); b.clock = 2.0 - k * 0.25; until(h, () => { bot.play(); return !!h.run.fallen || b.x > q.x + 3; }, 8); expect(h.run.fallen, `${tall ? 'high' : 'low'}, own hic ${k}`).toBeUndefined(); }
  });
  it('is announced at the edge; it can be told which bounce it will be for 0.45 s before the last moment to touch', () => {
    const { g, b, q } = scene(false); until(g, () => (g.view().coming ?? []).some(c => c.id === 'beachball'), 4);
    until(g, () => q.x < g.view().camX + g.view().streetW, 3); const t0 = g.run.t, v = g.run.street.speed(b.x) + BALL.speed; // it is in the picture now
    const meets = (q.x - b.x - BODY.half) / v, release = 0.21, held = 0.32; expect(meets - release - held + 0.5, `${t0}`).toBeGreaterThan(0.45); // announced 0.5 s before that
  });
  it('the first that he meets is a low one, and of the later ones there are both', () => {
    const st = createStreet(4, { later: true, rows: true, kinder: ['beachball'], known: FRESH_IDS.filter(id => id !== 'beachball') }); const first = [...stretches(st)].flatMap(s => s.things).find(t => t.id === 'beachball'); expect(first).toBeDefined(); expect(first!.x).toBeGreaterThanOrEqual(1630); expect(first!.tall).toBe(false);
    const others = FRESH_IDS.filter(id => id !== 'beachball'); /* the more there is out there, the rarer each: here it gets its turn first */ const both = new Set<unknown>(); for (let seed = 1; seed <= 23 && both.size < 2; seed += 2) for (const s of stretches(createStreet(seed, { later: true, rows: true, known: FRESH_IDS, stood: [...others, ...others, ...others] }), 2600)) for (const t of s.things) if (t.id === 'beachball') both.add(t.tall); expect(both.size).toBe(2);
  });
});

describe('the boom of a level crossing', () => {
  const scene = (beat: number, ahead = 8, dist = 1620) => { const save = createProgress(), g = street(dist, save), b = g.run.body, q = put(g, 'boom', b.x + BODY.half + ahead); q.beat = beat; b.clock = -9; return { g, b, q, save }; }, { down, up } = BOOM.beats;
  it('comes down with its bell going, 0.45 s before anybody has to duck: whoever walks into it has met it, whoever bends his knees walks under', () => {
    const { g, q } = scene(down), bell = until(g, () => things(g.drainEvents(), 'boom').includes('bell') || !!q.off, 3); expect(bell).toBeDefined(); expect((q.x - g.run.body.x - BODY.half) / g.run.street.speed(1620)).toBeGreaterThan(0.45 + BODY.duckTime);
    until(g, () => !!g.run.fallen, 3); expect(g.run.fallen).toMatchObject({ by: 'boom', kind: 'bonk' }); expect(q.act).toBe(0); expect(texts(g).filter(k => k.startsWith('fall.'))).toEqual([expect.stringMatching(/^fall\.boom\.[123]$/)]);
    const low = scene(down); until(low.g, () => low.q.x - low.b.x < 0.9, 3); hold(low.g, 0.95); until(low.g, () => low.b.x > low.q.x + low.q.w + 1, 3); expect(low.g.run.fallen).toBeUndefined(); expect(low.save.met).toContain('boom'); expect(low.g.run.hatOff).toBe(0);
  });
  it('goes up in time for whoever sees that it will: he walks through; with his knees bent as well', () => {
    const { g, b, q } = scene(up); pass(g, 0.3); expect(g.view().obstacles[0]!.act).toBe(0); until(g, () => b.x > q.x + q.w + 1, 4); expect(g.run.fallen).toBeUndefined();
    const low = scene(up); until(low.g, () => low.q.x - low.b.x < 0.9, 3); hold(low.g, 0.95); until(low.g, () => low.b.x > low.q.x + low.q.w + 1, 3); expect(low.g.run.fallen).toBeUndefined();
  });
  it('is passed by a perfect player whichever way it stands, whenever his own hiccup is due', () => {
    for (const beat of [down, up]) for (let k = 0; k < 8; k += 2) { const { g, b, q } = scene(beat, 10), bot = createBot(g, PERFECT, 3); b.clock = 2.0 - k * 0.25; until(g, () => { bot.play(); return !!g.run.fallen || b.x > q.x + q.w + 2; }, 8); expect(g.run.fallen, `beat ${beat}, own hic ${k}`).toBeUndefined(); }
  });
});

describe('the trampoline', () => {
  const scene = (ahead = 3, dist = 1560) => { const save = createProgress(), g = street(dist, save), b = g.run.body, q = put(g, 'trampoline', b.x + BODY.half + ahead); b.clock = -9; return { g, b, q, save }; };
  const onto = (x = scene(), held = 0.2) => { until(x.g, () => x.q.x - x.b.x < 1.6 + held * 4.6, 3); hold(x.g, held); return x; };
  it('throws whoever comes down on it over the shed, and nothing has to be done', () => {
    const { g, b, q, save } = onto(), events = until(g, () => q.harmless, 2); expect(things(events, 'trampoline')).toEqual(['throw']); expect(topOf(b)).toBeCloseTo(q.hi + TRAMPOLINE.throws, 1); expect(topOf(b)).toBeGreaterThan(1.7 * HIC.high); expect(save.met).toContain('trampoline'); expect(hics(events)).toEqual([]);
    let near = 9; const down = until(g, () => { const d = b.x - q.x; if (d > TRAMPOLINE.shed - BODY.half && d < TRAMPOLINE.ends + BODY.half) near = Math.min(near, b.y - (Math.abs(d - 3.45) < 0.5 ? TRAMPOLINE.roof : TRAMPOLINE.wall)); return !b.flying; }, 3);
    expect(near).toBeGreaterThan(0); expect(b.x).toBeGreaterThan(q.x + TRAMPOLINE.ends); expect(hics(down)).toEqual([]); expect(g.run.fallen).toBeUndefined(); expect(texts(g)).toContain('note.trampoline');
  });
  it('and his thumb changes nothing about it: held, or let go in the air', () => {
    const { g, b, q } = onto(); g.press(); until(g, () => q.harmless, 2); expect(topOf(b)).toBeCloseTo(q.hi + TRAMPOLINE.throws, 1); expect(b.holding).toBe(true); g.release(); until(g, () => !b.flying, 3); expect(g.run.fallen).toBeUndefined(); expect(b.x).toBeGreaterThan(q.x + TRAMPOLINE.ends);
  });
  it('is fallen over by whoever walks into it; and whoever jumps over it finds the shed', () => {
    const { g } = scene(); until(g, () => !!g.run.fallen, 3); expect(g.run.fallen).toMatchObject({ by: 'trampoline', kind: 'trip' }); expect(texts(g).filter(k => k.startsWith('fall.'))).toEqual([expect.stringMatching(/^fall\.trampoline\.[123]$/)]);
    const over = scene(6); until(over.g, () => over.q.x - over.b.x < 5.3, 3); hold(over.g, 0.9); until(over.g, () => !!over.g.run.fallen || over.q.harmless, 3); expect(over.q.harmless).toBe(false); expect(over.g.run.fallen).toMatchObject({ by: 'trampoline', kind: 'bonk' });
  });
  it('the x and the o know about it; and a perfect player always comes down on it', () => {
    const { g, q } = scene(5); until(g, () => q.x - g.run.body.x < 2.2, 3); g.press(); pass(g, 0.15); expect(g.view().marks.find(m => m.kind === 'o')?.y ?? 0).toBeCloseTo(q.hi, 1);
    for (let k = 0; k < 8; k += 2) { const { g: h, b, q: t } = scene(10), bot = createBot(h, PERFECT, 3); put(h, 'bin', t.x + 9); b.clock = 2.0 - k * 0.25; until(h, () => { bot.play(); return !!h.run.fallen || b.x > t.x + 11; }, 8); expect(h.run.fallen, `own hic ${k}`).toBeUndefined(); }
  });
});

describe('the balloons', () => {
  const scene = (ahead = 4, dist = 1750) => { const save = createProgress(), g = street(dist, save), b = g.run.body, q = put(g, 'balloons', b.x + BODY.half + ahead); b.clock = -9; return { g, b, q, save }; };
  const take = (x = scene(), held = 0.15) => { until(x.g, () => x.q.x - x.b.x < 0.75 + held * 4.7, 3); hold(x.g, held); return x; };
  it('are his if he is in the air near the knot, and from the top of that hop he comes down three times slower', () => {
    const plain = scene(30); hold(plain.g, 0.15); const p0 = plain.g.run.t; until(plain.g, () => !plain.b.flying, 2); const short = plain.g.run.t - p0;
    const { g, b, q, save } = take(), t0 = g.run.t, events = until(g, () => !!b.floats, 1); expect(things(events, 'balloons')).toEqual(['grab']); expect(q.gone).toBe(true); expect(save.met).toContain('balloons'); expect(g.view().obstacles[0]!.gone).toBe(true); expect(g.view().hik.bunch).toBeDefined();
    const down = until(g, () => !b.flying, 3); expect(g.run.t - t0).toBeCloseTo(short * 2, 1); expect(g.run.t - t0).toBeGreaterThan(short + 0.4); expect(things([...down, ...pass(g, 0.02)], 'balloons')).toEqual(['away']); expect(texts(g)).toContain('note.balloons');
    expect(g.view().hik.bunch!.off).toBeGreaterThanOrEqual(0); pass(g, 1.2); expect(g.view().hik.bunch).toBeUndefined(); expect(g.run.fallen).toBeUndefined(); hold(g, 0.15); until(g, () => !b.flying, 1); // and the next hop is like any other
  });
  it('stay where they are if he walks by, and nothing of them is in his way', () => {
    const { g, b, q } = scene(); until(g, () => b.x > q.x + 2, 4); expect(q.gone).toBe(false); expect(g.run.fallen).toBeUndefined(); expect(g.run.nears).toEqual([]);
  });
  it('carry him over the wide hole behind them with a small hop, where a small hop without them ends in it', () => {
    const wide = (x: ReturnType<typeof scene>): void => { const h = put(x.g, 'undrawn', x.q.x + 1); h.w = BALLOONS.hole; };
    const a = scene(); wide(a); take(a, 0.2); until(a.g, () => a.b.x > a.q.x + 6, 4); expect(a.g.run.fallen).toBeUndefined(); expect(a.g.run.gags).toEqual([]);
    const c = scene(); wide(c); c.q.gone = true; take(c, 0.2); until(c.g, () => !!c.g.run.fallen, 3); expect(c.g.run.fallen!.kind).toBe('out');
    for (let k = 0; k < 8; k += 2) { const { g, b, q } = scene(7), bot = createBot(g, PERFECT, 3), h = put(g, 'undrawn', q.x + 1); h.w = BALLOONS.hole; b.clock = 2.0 - k * 0.25; until(g, () => { bot.play(); return !!g.run.fallen || b.x > q.x + 7; }, 8); expect(g.run.fallen, `own hic ${k}`).toBeUndefined(); expect(g.run.gags).toEqual([]); }
  });
  it('the o on the pavement knows how far they will carry him', () => {
    const { g, b, q } = scene(); until(g, () => q.x - b.x < 0.75 + 0.7, 3); g.press(); pass(g, 0.15); const o = g.view().marks.find(m => m.kind === 'o')!; g.release(); until(g, () => !b.flying, 3); expect(b.x).toBeCloseTo(o.x, 1); expect(o.x - q.x).toBeGreaterThan(3);
  });
  it('never stand before a hole until he has met them', () => {
    for (const seed of [2, 4, 6, 8]) { const st = createStreet(seed, { later: true, rows: true, kinder: ['balloons'], known: FRESH_IDS.filter(id => id !== 'balloons') }), all = [...stretches(st)].flatMap(s => s.things), i = all.findIndex(t => t.id === 'balloons'); if (i >= 0 && all[i + 1]) expect(all[i + 1]!.w).not.toBe(BALLOONS.hole); }
  });
});

describe('Night 4: the underpass', () => {
  const scene = (ahead = 1, dist = 1520) => { const save = createProgress(), g = street(dist, save), b = g.run.body, q = put(g, 'underpass', b.x + BODY.half + ahead); b.clock = -9; return { g, b, q, save }; };
  const inside = (x = scene()) => { until(x.g, () => x.b.x > x.q.x + 1, 3); return x; };
  it('every hiccup comes back: 0.8 s later a small one, by itself; and an echo has no echo', () => {
    const { g, b, save } = inside(), let1 = hold(g, 0.15), t0 = g.run.t; expect(hics(let1)).toMatchObject([{ how: 'let' }]); expect(save.met).toContain('underpass');
    const again = until(g, () => b.flying && b.v0 < 5.5, 2); expect(hics(again)).toMatchObject([{ how: 'echo' }]); expect(g.run.t - t0).toBeCloseTo(UNDERPASS.after, 1); expect(topOf(b)).toBeCloseTo(UNDERPASS.height, 2);
    expect(hics(pass(g, 1.6))).toEqual([]);
  });
  it('one that is still in the air when it comes back has it as soon as his feet touch; a finger swallows it', () => {
    const { g, b } = inside(); hold(g, 0.9); const top = topOf(b); expect(hics(pass(g, 0.9))).toEqual([]); expect(b.flying).toBe(true); expect(hics(until(g, () => topOf(b) < top / 2, 1))).toMatchObject([{ how: 'echo' }]);
    const two = inside(); hold(two.g, 0.15); pass(two.g, 0.65); two.g.press(); expect(hics(pass(two.g, 0.5))).toEqual([]); two.g.release(); expect(hics(two.g.drainEvents())).toMatchObject([{ how: 'let' }]);
  });
  it('his own come back too; before it and behind it none does', () => {
    const { g, b } = inside(); b.clock = 9; expect(hics(until(g, () => b.flying, 1))).toMatchObject([{ how: 'own' }]); expect(hics(pass(g, 0.9))).toMatchObject([{ how: 'echo' }]);
    const out = scene(6); hold(out.g, 0.12); expect(hics(pass(out.g, 1.1))).toEqual([]);
    const past = scene(); until(past.g, () => past.b.x > past.q.x + UNDERPASS.long, 6); expect(things(past.g.drainEvents(), 'underpass')).toEqual([]); pass(past.g, 0.02); expect(texts(past.g)).toContain('note.underpass'); hold(past.g, 0.12); expect(hics(pass(past.g, 1.1))).toEqual([]);
  });
  it('says at its mouth what it does, and shows the echo on its way; the x on the pavement knows where it will be', () => {
    const { g, b, q } = inside(); expect(texts(g)).toContain('seen.underpass'); hold(g, 0.12); pass(g, 0.6); const v = g.view(); expect(v.obstacles[0]).toMatchObject({ id: 'underpass', w: UNDERPASS.long }); expect(v.obstacles[0]!.act).toBeCloseTo(0.75, 1); expect(v.obstacles[0]!.at).toBeGreaterThan(0);
    const x = v.marks.find(m => m.kind === 'x')!; expect(x).toBeDefined(); until(g, () => b.flying, 1); expect(b.x).toBeCloseTo(x.x, 1); expect(q.gone).toBe(false);
  });
  it('is walked by a perfect player with a bin, a lamp and a bin in it, whenever his own hiccup is due', () => {
    for (let k = 0; k < 8; k++) { const { g, b, q } = scene(5), bot = createBot(g, PERFECT, 3); put(g, 'bin', q.x + 3.5); put(g, 'lamp', q.x + 8.5); put(g, 'bin', q.x + 14); b.clock = 2.0 - k * 0.25; until(g, () => { bot.play(); return !!g.run.fallen || b.x > q.x + 20; }, 9); expect(g.run.fallen, `own hic ${k}`).toBeUndefined(); }
  });
  it('has only what everybody knows in it, nothing drunk, and ends before a gate', () => {
    let n = 0; for (const seed of [1, 2, 3, 4, 5, 6, 7, 8]) { const st = seed % 2 ? known(seed) : createStreet(seed, { later: true, rows: true, kinder: ['underpass'], known: FRESH_IDS }); for (const s of stretches(st)) for (const t of s.things) if (t.id === 'underpass') { n++; const end = t.x + UNDERPASS.long; expect(end).toBeLessThan(s.door - 8); expect(s.zones.some(z => z.to > t.x && z.from < end)).toBe(false); for (const o of s.things) if (o !== t && o.x > t.x && o.x < end) expect(UNDERPASS.made).toContain(o.id); } }
    expect(n).toBeGreaterThan(2);
  });
});

describe('her shopping bags', () => {
  const scene = (ahead = 1, dist = 1670) => { const save = createProgress(), g = street(dist, save), b = g.run.body, q = put(g, 'bags', b.x + BODY.half + ahead); b.clock = -9; return { g, b, q, save }; };
  it('are handed to him as he goes by, and until her door, 30 m on, every hiccup is half as high: his own, and those that he lets go', () => {
    const { g, b, q, save } = scene(); hold(g, 0.1); expect(topOf(b)).toBeCloseTo(HIC.low, 2); const events = until(g, () => b.laden !== undefined, 2); expect(things([...events, ...pass(g, 0.02)], 'bags').length + things(events, 'bags').length).toBeGreaterThan(0); expect(save.met).toContain('bags'); expect(g.view().hik.laden).toBeDefined();
    until(g, () => !b.flying, 2); hold(g, 0.9); expect(topOf(b)).toBeCloseTo(HIC.high / 2, 1); until(g, () => !b.flying, 2); b.clock = 9; until(g, () => b.flying, 1); expect(topOf(b)).toBeCloseTo(HIC.low / 2, 2); b.clock = -99; until(g, () => !b.flying, 2);
    const her = g.view().obstacles.filter(o => o.id === 'bags'); expect(her.at(-1)!.x).toBeCloseTo(q.x + BAGS.far, 3); expect(her.at(-1)!.act).toBe(1);
    b.clock = -99; const back = until(g, () => b.laden === undefined, 9); expect(b.x).toBeCloseTo(q.x + BAGS.far, 0); expect(things([...back, ...pass(g, 0.02)], 'bags')).toEqual(['back']); expect(texts(g)).toContain('note.bags'); expect(g.view().hik.laden).toBeUndefined(); hold(g, 0.9); expect(topOf(b)).toBeCloseTo(HIC.high, 1); expect(g.run.fallen).toBeUndefined();
  });
  it('one that waits in the air for his feet is half as high too, and the o on the pavement knows', () => {
    const { g, b } = scene(); until(g, () => b.laden !== undefined, 2); g.press(); pass(g, 0.5); const o = g.view().marks.find(m => m.kind === 'o')!; g.release(); g.drainEvents(); g.press(); pass(g, 0.2); g.release(); const x = b.x; until(g, () => b.sinceLand < 0.01, 2); expect(b.x).toBeGreaterThan(x); expect(b.x).toBeCloseTo(o.x, 1); pass(g, 0.02); expect(topOf(b)).toBeLessThan(0.8);
  });
  it('have in front of them only what can be got past with them, nothing drunk, and end before a gate', () => {
    let n = 0; for (const seed of [2, 4, 6, 8, 10]) { const st = createStreet(seed, { later: true, rows: true, kinder: ['bags'], known: FRESH_IDS.filter(id => id !== 'bags') }); for (const s of stretches(st)) { for (const t of s.things) if (t.id === 'bags') { n++; const end = t.x + BAGS.far; expect(end).toBeLessThan(s.door - 8); expect(s.zones.some(z => z.to > t.x && z.from < end)).toBe(false); const there = s.things.filter(o => o !== t && o.x > t.x && o.x < end); expect(there.length, `seed ${seed}`).toBeGreaterThan(1); for (const o of there) expect([...BAGS.made, 'undrawn']).toContain(o.id); }
      if (s.things.some(t => t.id === 'bags')) { const fell = replay(st, s, s.ways[0]!); if (fell) expect.fail(`seed ${seed}, ${s.from} m: ${fell}`); } } }
    expect(n).toBeGreaterThan(3);
  });
  it('are carried home by a perfect player', () => {
    for (let k = 0; k < 6; k += 2) { const { g, b, q } = scene(3), bot = createBot(g, PERFECT, 3); put(g, 'kerb', q.x + 5); put(g, 'lamp', q.x + 10); put(g, 'hose', q.x + 17); put(g, 'bikes', q.x + 23); b.clock = 2.0 - k * 0.25; until(g, () => { bot.play(); return !!g.run.fallen || b.x > q.x + 31; }, 12); expect(g.run.fallen, `own hic ${k}`).toBeUndefined(); }
  });
});

describe('the scaffolding', () => {
  const scene = (ahead = 4, dist = 1720) => { const save = createProgress(), g = street(dist, save), b = g.run.body, x = b.x + BODY.half + ahead, q = put(g, 'scaffold', x), kerb = put(g, 'kerb', x + SCAFFOLD.low), bin = put(g, 'bin', x + SCAFFOLD.up); kerb.level = 'low'; bin.level = 'up'; bin.asleep = true; b.clock = -9; return { g, b, q, kerb, bin, save }; };
  it('is walked up by whoever comes to the plank, and up there it is a pavement like any other: a hop is as high, a bin is a bin, and the kerb below is nobody\'s business', () => {
    const { g, b, q, bin, kerb, save } = scene(), events = until(g, () => !!b.road, 3); expect(things(events, 'scaffold')).toEqual(['up']); expect(save.met).toContain('scaffold'); expect(g.view().hik.y).toBeLessThan(0.1);
    until(g, () => b.x > q.x + SCAFFOLD.ramp + 0.1, 2); expect(b.y).toBe(0); expect(g.view().hik).toMatchObject({ y: SCAFFOLD.h, mode: 'walk', road: 'up' }); expect(g.view().obstacles.find(o => o.id === 'bin')!.y).toBe(SCAFFOLD.h);
    hold(g, 0.6); const top = topOf(b); expect(top).toBeGreaterThan(1.5); until(g, () => b.vy < 0, 1); expect(g.view().hik.y).toBeCloseTo(SCAFFOLD.h + top, 1);
    const down = until(g, () => !b.road, 4); expect(g.run.fallen).toBeUndefined(); expect(bin.passed).toBe(true); expect(b.x).toBeCloseTo(q.x + q.w, 0); expect(things([...down, ...pass(g, 0.02)], 'scaffold')).toEqual(['end']); expect(g.view().hik.y).toBeLessThan(0.05); expect(texts(g)).toContain('note.scaffold'); expect(kerb.harmless).toBe(false);
    const { g: h } = scene(); until(h, () => !!h.run.fallen, 6); expect(h.run.fallen!.by).toBe('bin'); expect(texts(h).filter(k => k.startsWith('fall.'))).toEqual([expect.stringMatching(/^fall\.scaffold\.[123]$/)]);
  });
  it('is gone under by whoever has his knees bent at the plank: down there no hiccup gets higher than half a metre, and the bin above is nobody\'s business', () => {
    const { g, b, q, bin } = scene(); until(g, () => q.x - b.x < 0.8, 3); g.press(); const events = until(g, () => !!b.road, 1); expect(things(events, 'scaffold')).toEqual(['low']); expect(g.view().hik).toMatchObject({ road: 'low' }); pass(g, 0.7); g.release(); g.drainEvents(); expect(topOf(b)).toBeCloseTo(SCAFFOLD.under, 2); expect(g.view().obstacles.find(o => o.id === 'scaffold')!.squash).toBeGreaterThan(0.9);
    until(g, () => b.x > q.x + q.w + 0.5, 4); expect(g.run.fallen).toBeUndefined(); expect(bin.harmless).toBe(false); expect(g.run.nears).toEqual([]); hold(g, 0.6); expect(topOf(b)).toBeGreaterThan(1.5);
  });
  it('the o knows how high the deck is, and how low', () => {
    const { g, b, q } = scene(); until(g, () => b.x > q.x + 1.7, 3); g.press(); pass(g, 0.15); const o = g.view().marks.find(m => m.kind === 'o')!; expect(o.y).toBeCloseTo(SCAFFOLD.h, 1); g.release(); until(g, () => !b.flying, 2); expect(b.x).toBeCloseTo(o.x, 1);
    const low = scene(); until(low.g, () => low.q.x - low.b.x < 0.6, 3); low.g.press(); pass(low.g, 0.6); const p = low.g.view().marks.find(m => m.kind === 'o')!; expect(p.y).toBeUndefined(); low.g.release(); until(low.g, () => !low.b.flying, 2); expect(low.b.x).toBeCloseTo(p.x, 1);
  });
  it('a perfect player gets to the other end of it, whenever his own hiccup is due', () => {
    for (let k = 0; k < 8; k++) { const { g, b, q } = scene(6), bot = createBot(g, PERFECT, 3); b.clock = 2.0 - k * 0.25; until(g, () => { bot.play(); return !!g.run.fallen || b.x > q.x + q.w + 1; }, 8); expect(g.run.fallen, `own hic ${k}`).toBeUndefined(); expect(g.run.tripped, `own hic ${k}`).toBeLessThan(0); }
  });
  it('on every street both roads are proved, and what was found on either is walked on the real game', () => {
    let n = 0; for (const seed of [2, 4, 6, 8, 10, 12]) { const st = createStreet(seed, { later: true, rows: true, kinder: ['scaffold'], known: FRESH_IDS.filter(id => id !== 'scaffold') }); for (const s of stretches(st)) { const i = s.things.findIndex(t => t.id === 'scaffold'); if (i < 0) continue; n++; expect(s.things.slice(i + 1, i + 3).map(t => t.level)).toEqual(['low', 'up']);
      const roads = new Map<string, Foothold>(); for (const w of s.ways) for (let f: Foothold | undefined = w; f; f = f.before) if (f.road && !roads.has(f.road.at)) roads.set(f.road.at, w); for (const [at, w] of roads) { const fell = replay(st, s, w); if (fell) expect.fail(`seed ${seed}, ${s.from} m, ${at}: ${fell}`); } } }
    expect(n).toBeGreaterThan(3);
  });
});
