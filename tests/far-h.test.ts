// Band H of the further things (3570 to 3990 m, things-100.md 74 to 80): the rules of each, and the proof of every street out there. The streets here are made from 3350 m on (StreetOptions.begins): walking there would take the tests an hour.
import { describe, expect, it } from 'vitest';
import type { GameEvent, ObstacleId } from '../src/contract';
import { translate } from '../src/content/strings';
import { createBot, PERFECT } from '../src/core/bot';
import { createGame } from '../src/core/game';
import { createProgress, MEETS } from '../src/core/run';
import { createStreet, type Street } from '../src/core/street';
import type { Stretch } from '../src/core/stretch';
import type { Thing } from '../src/core/things';
import { BAND_H_IDS, BODY, DRUM, FILM, FLOWERS, FOLLOWERS, FRESH, FRESH_IDS, HIC, ICE, KINDER, NEW, PROOF, ROOFS, SIZE, SKATES, STEP, WIND } from '../src/core/tuning';
import { meet, ownHicAt, past, spread, startFoothold, type Foothold, type Meeting } from '../src/core/way';
import { Pace } from '../src/core/pace';
import { slowsOf, windsOf } from '../src/core/far-d';
import { carsAt, WIND_LONG } from '../src/core/band-h';
import { hitHeight, topOf } from '../src/core/body';
import { emptyStreet, hics, hold, pass, put, replay, until } from './play';

const BAND = BAND_H_IDS, FROM = 3400, TO = 4300, OFF = PROOF.margin - STEP, OTHERS = FRESH_IDS.filter(id => !BAND.includes(id));
const made = new Map<string, Street>();
/** Many of one thing: streets for a save that knows it all, on which everything else has stood already. */
const often = (id: ObstacleId, seeds = 8): Street[] => Array.from({ length: seeds }, (_, i) => { const key = `${id}${i}`; if (!made.has(key)) { const rest = FRESH_IDS.filter(o => o !== id); made.set(key, createStreet(i + 70, { begins: FROM, later: true, rows: true, stood: [...rest, ...rest, ...rest, ...rest, ...rest], known: FRESH_IDS, kinder: [] })); } return made.get(key)!; });
const has = (events: GameEvent[], id: ObstacleId, what: string): boolean => events.some(e => e.type === 'thing' && e.id === id && e.what === what);
/** known: for a save that has met it all. fresh: for one that has met everything before this band, and none of this. */
const streetOf = (seed: number, who: 'known' | 'fresh'): Street => { const key = who + seed; if (!made.has(key)) made.set(key, createStreet(seed, { begins: FROM, later: true, rows: true, stood: who === 'known' ? [...OTHERS, ...OTHERS, ...OTHERS, ...OTHERS] : [] /* there are so many by now: those of this band get their turn first */, known: who === 'known' ? FRESH_IDS : OTHERS, kinder: who === 'known' ? [] : [...BAND] })); return made.get(key)!; };
const stretches = function* (street: Street, to = TO): Generator<Stretch> { for (let x = FROM; x < to; x = street.at(x).door) yield street.at(x); };
const thingsOf = (street: Street): Thing[] => [...stretches(street)].flatMap(s => s.things);
const every = function* (seeds = 12): Generator<[Street, 'known' | 'fresh', number]> { for (let seed = 1; seed <= seeds; seed++) for (const who of ['known', 'fresh'] as const) yield [streetOf(seed, who), who, seed]; };

/** (The street of the first evenings has its doors at 3670, 3780 and 3890 m.) He has just landed at `dist`, with nothing on the street and nothing drunk about it, and his own hiccup is a long way off. */
const alone = (dist: number, save = createProgress()): ReturnType<typeof emptyStreet> => { const g = emptyStreet(dist, { save }); for (const x of [dist, dist + 120]) g.run.street.at(x).zones.length = 0; g.run.body.clock = -9; g.run.touched = true; return g; };
const words = (id: ObstacleId): void => { for (const lang of ['en', 'da', 'fa'] as const) for (const key of [`name.${id}`, `note.${id}`, `fall.${id}.1`, `fall.${id}.2`, `fall.${id}.3`]) expect(translate(lang, key as Parameters<typeof translate>[1]).length).toBeGreaterThan(1); };
const notes = (g: ReturnType<typeof emptyStreet>): string[] => g.view().texts.map(t => t.key);

describe('band H: every street out there is proved', () => {
  it('the way that was found is walked on the real game, and each of them really stands there', () => {
    const seen = new Set<ObstacleId>();
    for (const [street, who, seed] of every()) for (const s of stretches(street)) { for (const t of s.things) seen.add(t.id); if (s.things.some(t => BAND.includes(t.id))) { const fell = replay(street, s, s.ways[0]!); if (fell) expect.fail(`${who}, seed ${seed}, ${s.from} m: ${fell}`); } }
    for (const id of BAND) expect(seen, id).toContain(id);
  });
  it('and every release in it may be 0.04 s early or late', () => {
    for (const [street, who, seed] of every(3)) for (const s of stretches(street)) if (s.things.some(t => BAND.includes(t.id))) for (let f: Foothold | undefined = s.ways[0]; f?.before; f = f.before) if (!f.own && f.lid === undefined) for (const off of [-OFF, OFF]) { const fell = replay(street, s, f, off); if (fell) expect.fail(`${who}, seed ${seed}, ${s.from} m, release at ${f.hop.t.toFixed(2)} s: ${fell}`); }
  });
  it('a perfect player is not stopped by any of it, and needs no gag: 10 streets from 3400 to 4300 m', () => {
    for (let seed = 1; seed <= 10; seed++) {
      const g = createGame({ seed, dist: FROM, begins: FROM, later: true, rows: true, save: { ...createProgress(), met: seed % 2 ? [...MEETS] : [...KINDER.first] } }), bot = createBot(g, PERFECT, seed); g.run.touched = true;
      while (!g.run.fallen && g.run.body.x < TO) { bot.play(); g.step(); g.drainEvents(); }
      expect(g.run.fallen?.by, `seed ${seed} at ${g.run.body.x.toFixed(0)} m`).toBeUndefined(); expect(g.run.gags, `seed ${seed}`).toEqual([]);
    }
  });
  it.each(BAND)('%s: not before its distance for somebody new to it, alone the first time, and sooner for whoever knows it', id => {
    let first = Infinity, n = 0;
    for (const [street, who, seed] of every()) {
      const all = thingsOf(street), i = all.findIndex(t => t.id === id);
      if (who === 'known') continue;
      if (i < 0) continue;
      const a = all[i]!, last = all.filter(t => t.kinder && t.id === id).at(-1)!, before = all[i - 1], after = all.slice(all.indexOf(last) + 1).find(t => t.x > last.x + last.w), v = street.speed(a.x); n++;
      expect(a.kinder, `seed ${seed}`).toBe(true); expect(a.x).toBeGreaterThanOrEqual(FRESH[id]!.from);
      if (before && before.x > street.at(a.x).start) expect((a.x - before.x - before.w) / v, `seed ${seed}, before`).toBeGreaterThan(KINDER.room * 0.95);
      if (after && after.x < street.at(a.x).door) expect((after.x - last.x - last.w) / v, `seed ${seed}, after`).toBeGreaterThan(KINDER.room * 0.95);
    }
    for (const street of often(id)) for (const t of thingsOf(street)) if (t.id === id) first = Math.min(first, t.x);
    expect(n).toBeGreaterThan(0); expect(first).toBeGreaterThanOrEqual(FRESH[id]!.from - NEW.sooner); expect(first).toBeLessThan(TO);
  });
  it.each(BAND)('%s has a name, a note and three excuses in three languages', id => words(id));
});

describe('followers', () => {
  const bins = (g: ReturnType<typeof alone>, n: number, loud = false): GameEvent[] => { const b = g.run.body, out: GameEvent[] = []; for (let i = 0; i < n; i++) { const v = g.run.street.speed(b.x), q = put(g, 'bin', b.x + 4.4); q.asleep = false; out.push(...pass(g, 3.4 / v - (loud ? 0.75 : 0.35) + 0.05), ...hold(g, loud ? 0.6 : 0.36), ...until(g, () => b.x > q.x + q.w + 0.5 && !b.flying, 3)); b.clock = -9; } return out; };
  /** Past the cat that sits there. */
  const scene = () => { const g = alone(3680), b = g.run.body, q = put(g, 'followers', b.x + 2); pass(g, 1); return { g, b, q }; };
  it('a cat sits beside the way, in nobody\'s way; three quiet passes later it walks behind him, then a duckling, then a snail', () => {
    const { g } = scene(); expect(g.run.fallen).toBeUndefined(); expect(g.progress.met).toContain('followers'); expect(g.view().hik.train).toBeUndefined();
    bins(g, 2); expect(g.view().hik.train).toBeUndefined(); expect(has(bins(g, 1), 'followers', 'cat')).toBe(true); expect(g.view().hik.train).toMatchObject([{ who: 'cat' }]); expect(notes(g)).toContain('note.followers');
    expect(has(bins(g, 3), 'followers', 'duckling')).toBe(true); expect(has(bins(g, 3), 'followers', 'snail')).toBe(true); expect(g.view().hik.train!.map(f => f.who)).toEqual(['cat', 'duckling', 'snail']); bins(g, 1); expect(g.run.fallen).toBeUndefined();
  });
  it('a loud hiccup begins the count again, and sends nobody away', () => {
    const { g } = scene(); bins(g, 2); bins(g, 1, true); expect(g.run.train!.quiet).toBe(0); bins(g, 2); expect(g.run.train!.who).toBe(0); bins(g, 1); expect(g.run.train!.who).toBe(1); bins(g, 1, true); expect(g.run.train!.who).toBe(1);
  });
  it('whoever has not met the cat has nobody behind him', () => { const g = alone(3680); bins(g, 4); expect(g.run.train).toBeUndefined(); });
  it('the cat clears the pigeons, and his hat stays on; the duckling says where a hole is', () => {
    const { g, b } = scene(); bins(g, 6); const birds = put(g, 'pigeons', b.x + 9), events = until(g, () => birds.off !== undefined, 2); expect(events).toContainEqual({ type: 'pigeons', hat: false }); expect(birds.x - b.x).toBeGreaterThan(5.4); expect(g.view().hik.train![0]!.help).toBeGreaterThanOrEqual(0); pass(g, 2); expect(g.run.hat).toBeUndefined();
    const pit = put(g, 'undrawn', b.x + 9), said = until(g, () => b.x > pit.x - 0.8, 3); expect(said.filter(e => e.type === 'thing' && e.what === 'hole')).toHaveLength(1); expect(FOLLOWERS.warns).toBeGreaterThan(1);
  });
  it('they wait for him when he falls, and the next walk begins without them', () => {
    const { g, b } = scene(); bins(g, 3); put(g, 'bin', b.x + 2); until(g, () => !!g.run.fallen, 2); expect(g.view().hik.train).toHaveLength(1);
  });
});

describe('the ice-cream van', () => {
  /** taps: so many seconds off the beat, for each note. */
  const scene = (taps: number[]) => { const g = alone(3680), b = g.run.body, q = put(g, 'icecream', b.x + 8), events = until(g, () => q.caught !== undefined, 3); let t = 0; const to = (at: number): void => { events.push(...pass(g, at - t)); t = at; }; taps.forEach((off, i) => { const at = ICE.first + i * ICE.beat + off; to(at - 0.12); events.push(...hold(g, 0.12)); t = at; b.clock = -9; }); to(4.2); return { g, b, q, events }; };
  it('rolls along and plays four notes; four taps on the beat are sprinkles and a cherry, and his next own hiccup is skipped', () => {
    const { g, b, q, events } = scene([0, 0, 0, 0]); for (let i = 0; i < 4; i++) expect(has(events, 'icecream', `note${i}`)).toBe(true); expect(events.filter(e => e.type === 'thing' && e.what === 'hit')).toHaveLength(4); expect(has(events, 'icecream', 'all')).toBe(true);
    expect(g.view().hik.sprinkles).toBe(4); b.waiting = 0; pass(g, 0.4); expect(b.clock).toBeLessThan(0); expect(g.run.fallen).toBeUndefined(); expect(notes(g)).toContain('note.icecream'); expect(g.progress.met).toContain('icecream'); expect(q.off).toBeDefined();
  });
  it('is played as well by somebody who is 0.12 s off; one who is 0.3 s off gets nothing for it, and nothing is lost', () => {
    expect(scene([0.12, -0.12, 0.1, -0.1]).g.run.sprinkles).toBe(4); const off = scene([0.3, 0, 0.3]); expect(off.g.run.sprinkles).toBe(1); expect(off.g.run.fallen).toBeUndefined(); expect(scene([]).g.run.sprinkles).toBeUndefined();
  });
  it('is beside him from the first note to the last', () => { const g = alone(3680), b = g.run.body, q = put(g, 'icecream', b.x + 8); until(g, () => q.caught !== undefined, 3); pass(g, ICE.first); expect(q.x - b.x).toBeLessThan(5); pass(g, 3 * ICE.beat); expect(q.x + q.w - b.x).toBeGreaterThan(2); expect(q.x).toBeGreaterThan(b.x - 1.5); });
  it('has the street to itself for as long as it plays', () => { for (const [street, who, seed] of every()) { const all = thingsOf(street); all.forEach((t, i) => { const next = all[i + 1]; if (t.id === 'icecream' && next && next.x < street.at(t.x).door) expect(next.x - t.x, `${who} ${seed}`).toBeGreaterThan((ICE.first + 3 * ICE.beat) * street.speed(t.x) - ICE.from); }); } });
});

describe('wind', () => {
  const scene = (tail = false) => { const g = alone(3680), b = g.run.body, q = put(g, 'wind', b.x + 2); q.tail = tail; return { g, b, q, v: g.run.street.speed(3680) }; };
  /** How far a hold of 0.5 s takes him, x metres behind the first pole. */
  const jump = (x: number, tail = false): number => { const { g, b, q } = scene(tail); until(g, () => b.x > q.x + x, 9); hold(g, 0.5); const from = b.x; b.head = -9; until(g, () => !b.flying, 3); return b.x - from; };
  it('against him it makes his jumps shorter, from behind longer, and between the two there is none', () => {
    const plain = jump(WIND.half - 2 + 0.05); // let go in the dead piece between the two
    expect(jump(2) / plain).toBeCloseTo(Math.sqrt(WIND.head), 1); expect(jump(16) / plain).toBeCloseTo(Math.sqrt(WIND.tail), 1); expect(jump(2, true) / plain).toBeCloseTo(Math.sqrt(WIND.tail), 1); expect(jump(16, true) / plain).toBeCloseTo(Math.sqrt(WIND.head), 1);
  });
  it('is as loud as ever, blows on his own hiccup too, and the o on the pavement knows', () => {
    const { g, b, q } = scene(); until(g, () => b.x > q.x + 2, 3); g.press(); pass(g, 0.5); const o = g.view().marks.find(m => m.kind === 'o')!; g.release(); const [hic] = hics(g.drainEvents()); expect(hic!.power).toBeCloseTo(0.5, 1); b.head = -9; until(g, () => !b.flying, 2); expect(b.x).toBeCloseTo(o.x, 1);
    b.clock = 1.98; until(g, () => b.flying, 1); expect(topOf(b)).toBeCloseTo(HIC.low * WIND.head, 2);
  });
  it('is shown by two flags, one for each way, and never ends a walk by itself', () => {
    const { g, b, q } = scene(); pass(g, 0.1); const flags = g.view().obstacles.filter(o => o.gale && !o.gale.len); expect(flags.map(o => o.gale!.blows)).toEqual([-1, 1]); expect(flags[1]!.x - flags[0]!.x).toBe(WIND.half + WIND.dead);
    const events = until(g, () => b.x > q.x + WIND_LONG + 1, 9); expect(has(events, 'wind', 'blows')).toBe(true); expect(has(events, 'wind', 'turns')).toBe(true); expect(g.run.fallen).toBeUndefined(); expect(g.progress.met).toContain('wind'); expect(notes(g)).toContain('note.wind'); expect(g.run.body.wind).toBeUndefined();
  });
  it('whatever he falls over in there, it was the wind', () => { const { g, b, q } = scene(); put(g, 'bin', q.x + 6); until(g, () => !!g.run.fallen, 4); expect(b.x).toBeLessThan(q.x + 7); expect(notes(g).filter(k => k.startsWith('fall.'))).toEqual([expect.stringMatching(/^fall\.wind\.[123]$/)]); });
  it('begins against him the first time, later from either side; and only old acquaintances stand in it', () => {
    const ways = new Set<boolean>(), inside = new Set<string>();
    for (const street of [...every()].map(([s]) => s).concat(often('wind'))) { const all = thingsOf(street); for (const t of all) if (t.id === 'wind') { if (t.kinder) expect(t.tail).toBe(false); ways.add(!!t.tail); for (const o of all) if (o !== t && o.x > t.x && o.x < t.x + WIND_LONG) inside.add(o.id); expect(street.at(t.x).door).toBeGreaterThan(t.x + WIND_LONG + 8); } }
    expect(ways.size).toBe(2); expect(inside.size).toBeGreaterThan(1); for (const id of inside) expect(WIND.made).toContain(id);
  });
});

describe('roller skates', () => {
  const scene = () => { const g = alone(3680), b = g.run.body, q = put(g, 'skates', b.x + 2); return { g, b, q, v: g.run.street.speed(3680) }; };
  it('are on his feet from there, for 32 m, and he is 1.22 times as fast, in the air too', () => {
    const { g, b, q, v } = scene(), events = until(g, () => !!b.wheels, 2); expect(has(events, 'skates', 'on')).toBe(true); expect(g.progress.met).toContain('skates'); const x = b.x; pass(g, 1); expect((b.x - x) / v).toBeCloseTo(SKATES.fast, 1); hold(g, 0.3); b.head = -9; const from = b.x; pass(g, 0.5); expect(b.flying).toBe(true); expect((b.x - from) / 0.5 / v).toBeCloseTo(SKATES.fast, 1);
    expect(g.view().hik.wheels!.left).toBeGreaterThan(0.5); expect(has(until(g, () => !b.wheels, 9), 'skates', 'off')).toBe(true); expect(b.x - q.x).toBeCloseTo(SKATES.long, 0); expect(notes(g)).toContain('note.skates'); const y = b.x; b.clock = -9; pass(g, 0.5); expect((b.x - y) / 0.5 / v).toBeCloseTo(1, 1); expect(g.view().hik.wheels).toBeUndefined(); expect(g.run.fallen).toBeUndefined();
  });
  it('come after whoever hops over them', () => { const { g, b, q } = scene(); pass(g, 0.05); hold(g, 0.1); expect(b.x).toBeLessThan(q.x); until(g, () => b.x > q.x + 0.1, 2); expect(b.flying).toBe(true); expect(b.wheels).toBe(true); });
  it('do not let him bend his knees: a lamp post hits him whatever he does; but he hiccups as high as ever, and the o knows how far', () => {
    const duck = scene(); put(duck.g, 'lamp', duck.q.x + 8); until(duck.g, () => duck.b.x > duck.q.x + 4, 3); duck.g.press(); pass(duck.g, 0.4); expect(hitHeight(duck.b)).toBe(BODY.stand); until(duck.g, () => !!duck.g.run.fallen, 2); expect(notes(duck.g).some(k => k.startsWith('fall.skates.'))).toBe(true);
    const { g, b, q } = scene(); until(g, () => b.x > q.x + 4, 3); g.press(); pass(g, 0.9); const o = g.view().marks.find(m => m.kind === 'o')!; g.release(); expect(topOf(b)).toBeCloseTo(HIC.high, 1); b.head = -9; until(g, () => !b.flying, 2); expect(b.x).toBeCloseTo(o.x, 1);
  });
  it('nothing that hangs stands in there, on any street, and all of it is over before a door', () => {
    let n = 0; for (const [street] of every()) { const all = thingsOf(street); for (const t of all) if (t.id === 'skates') { n++; expect(street.at(t.x).door).toBeGreaterThan(t.x + SKATES.long + 8); for (const o of all) if (o !== t && o.x + o.w > t.x && o.x < t.x + SKATES.long) expect(SKATES.made).toContain(o.id); } } expect(n).toBeGreaterThan(1);
  });
});

describe('the big drum', () => {
  /** Down on it with a small hop. offs: for each star, when a finger comes down, seconds from the beat (undefined: not at all). */
  const scene = (offs: (number | undefined)[] = [], ahead = 5) => {
    const g = alone(3680), b = g.run.body, v = g.run.street.speed(3680), q = put(g, 'drum', b.x + BODY.half + ahead), events: GameEvent[] = []; pass(g, ahead / v - 0.34); events.push(...hold(g, 0.24), ...until(g, () => !!b.drum, 2));
    const beat = 0.8 / (v * DRUM.pace), first = (q.x + DRUM.stars[0] - b.x) / (v * DRUM.pace), t0 = g.run.t; let top = 0;
    offs.forEach((off, i) => { if (off === undefined) return; events.push(...pass(g, t0 + first + i * beat + off - g.run.t)); g.press(); events.push(...pass(g, 0.04)); g.release(); });
    events.push(...until(g, () => q.off !== undefined, 4)); const x = b.x; b.head = -9; events.push(...until(g, () => { top = Math.max(top, b.y); return !b.flying; }, 3)); return { g, b, q, v, events, top, far: b.x - x, beat };
  };
  it('has a side: whoever walks into it falls over it', () => { const g = alone(3680), q = put(g, 'drum', g.run.body.x + 4); until(g, () => !!g.run.fallen, 3); expect(g.run.fallen).toMatchObject({ by: 'drum', kind: 'trip' }); expect(g.run.body.x).toBeLessThan(q.x); expect(notes(g).filter(k => k.startsWith('fall.'))).toEqual([expect.stringMatching(/^fall\.drum\.[123]$/)]); });
  it('carries whoever comes down on it from star to star, three beats of half a second, and throws him on', () => {
    const { g, events, top, far, v, beat } = scene(); expect(beat).toBeCloseTo(0.5, 1); expect(events.filter(e => e.type === 'thing' && e.what === 'beat0')).toHaveLength(2); expect(has(events, 'drum', 'throw0')).toBe(true); expect(top).toBeCloseTo(SIZE.drum.hi + DRUM.throws[0], 1); expect(far / v).toBeCloseTo(0.59, 1); expect(g.run.fallen).toBeUndefined(); expect(g.progress.met).toContain('drum'); expect(notes(g)).toContain('note.drum'); expect(hics(events)).toHaveLength(1);
  });
  it('a tap on a beat, a little early or a moment late, and he goes higher: three beats, four heights', () => {
    for (const [offs, n] of [[[-0.05], 1], [[-0.15, -0.05], 2], [[-0.18, 0.05, -0.02], 3], [[undefined, 0.06, -0.19], 2]] as [(number | undefined)[], 1 | 2 | 3][]) { const { top, events } = scene(offs); expect(has(events, 'drum', `throw${n}`), `${offs}`).toBe(true); expect(top, `${offs}`).toBeCloseTo(SIZE.drum.hi + DRUM.throws[n], 1); }
  });
  it('beside the beat it spoils it, so hammering is no help', () => {
    expect(has(scene([undefined, -0.28]).events, 'drum', 'throw0')).toBe(true); const g = alone(3680), b = g.run.body, v = g.run.street.speed(3680), q = put(g, 'drum', b.x + BODY.half + 5); pass(g, 5 / v - 0.34); hold(g, 0.24); until(g, () => !!b.drum, 2); while (b.drum) { hold(g, 0.03); pass(g, 0.04); } pass(g, 0.02); expect(q.hits).toBe(0);
  });
  it('the o on the pavement is on its skin, and the street behind it is empty as far as the highest throws him', () => {
    const g = alone(3680), b = g.run.body, v = g.run.street.speed(3680), q = put(g, 'drum', b.x + BODY.half + 5); pass(g, 5 / v - 0.34); g.press(); pass(g, 0.22); const o = g.view().marks.find(m => m.kind === 'o')!; expect(o.y).toBeCloseTo(q.hi, 1); expect(o.x).toBeGreaterThan(q.x - BODY.half);
    const best = scene([-0.05, -0.05, -0.05]); for (const [street, who, seed] of every()) { const all = thingsOf(street); all.forEach((t, i) => { const next = all[i + 1]; if (t.id === 'drum' && next && next.x < street.at(t.x).door) expect(next.x - BODY.half, `${who} ${seed}`).toBeGreaterThan(t.x + DRUM.stars[2] + best.far + 0.1 * v); }); }
  });
});

describe('the parked cars', () => {
  /** Three cars with everything that belongs to them. touch: when he lets go, seconds before he is at the first bonnet, and how long he held; undefined: he walks. */
  const scene = (touch?: [before: number, held: number], ahead = 6) => {
    const g = alone(3680), b = g.run.body, v = g.run.street.speed(3680), q = put(g, 'roofs', b.x + ahead); for (const at of ROOFS.lamps) { const l = put(g, 'lamp', q.x + at); l.level = 'up'; l.deck = ROOFS.roof; } for (const [id, at] of ROOFS.low) put(g, id, q.x + at).level = 'low';
    if (touch) { pass(g, ahead / v - touch[0] - touch[1]); hold(g, touch[1]); } const events = until(g, () => !!b.road, 3); b.head = -9; b.clock = Math.min(b.clock, -9); return { g, b, q, v, events };
  };
  it('a hop on to the first bonnet and he is on the roofs; on his feet he goes past them; and he has met them either way', () => {
    const up = scene([0.3, 0.4]); expect(has(up.events, 'roofs', 'up')).toBe(true); expect(up.b.road!.at).toBe('up'); until(up.g, () => !up.b.flying, 2); expect(up.b.x - up.q.x).toBeLessThan(2.5); expect(up.b.y).toBe(0); expect(up.g.view().hik.y).toBeCloseTo(carsAt(up.b.x - up.q.x), 1); expect(up.g.view().hik.y).toBeGreaterThan(0.7); expect(up.g.progress.met).toContain('roofs');
    const low = scene(); expect(has(low.events, 'roofs', 'low')).toBe(true); expect(low.g.view().hik.y).toBe(0); expect(low.g.run.fallen).toBeUndefined();
    const small = scene([0.5, 0.1]); expect(small.b.road!.at).toBe('low'); // too low by then
  });
  it('his way up there is one line: nowhere does he jump', () => {
    for (const touch of [[0.3, 0.4], [0.1, 0.5], [0.6, 0.9]] as [number, number][]) { const g = alone(3680), b = g.run.body, v = g.run.street.speed(3680), q = put(g, 'roofs', b.x + 6); pass(g, 6 / v - touch[0] - touch[1]); hold(g, touch[1]); b.head = -9; let was = g.view().hik.y, most = 0; until(g, () => { const { y } = g.view().hik; most = Math.max(most, Math.abs(y - was)); was = y; return b.x > q.x + 13; }, 6); expect(b.road, `${touch}`).toBeUndefined(); expect(most, `${touch}`).toBeLessThan(0.14); }
    const g = alone(3680), b = g.run.body, q = put(g, 'roofs', b.x + 2.4); hold(g, 0.3); until(g, () => b.x > q.x + 9.5 && !b.flying, 5); expect(b.road!.at).toBe('up'); b.head = -9; hold(g, 0.4); let was = g.view().hik.y, most = 0; until(g, () => { const { y } = g.view().hik; most = Math.max(most, Math.abs(y - was)); was = y; return !b.flying; }, 3); expect(b.x).toBeGreaterThan(q.x + 12); expect(most).toBeLessThan(0.12); // and off them again, in the air
  });
  it('up there the lamp posts are at the height of his head: knees bent from the first to the last, or it was the cars', () => {
    const duck = scene([0.3, 0.4]); until(duck.g, () => !duck.b.flying, 2); until(duck.g, () => duck.b.x > duck.q.x + 4.4, 2); duck.g.press(); until(duck.g, () => duck.b.x > duck.q.x + ROOFS.lamps[1] + 0.95, 2); duck.g.release(); duck.b.head = -9; until(duck.g, () => duck.b.x > duck.q.x + 14, 3); expect(duck.g.run.fallen).toBeUndefined(); expect(notes(duck.g)).toContain('note.roofs');
    const tall = scene([0.3, 0.4]); until(tall.g, () => !!tall.g.run.fallen, 3); expect(tall.g.run.fallen).toMatchObject({ by: 'lamp', kind: 'bonk' }); expect(tall.b.x).toBeLessThan(tall.q.x + 5.5); expect(notes(tall.g).some(k => k.startsWith('fall.roofs.'))).toBe(true); expect(tall.g.view().obstacles.find(o => o.id === 'lamp')!.lo).toBeCloseTo(ROOFS.roof + 0.7, 1);
  });
  it('below there is a bin to hop, and no lamp post reaches down to him', () => {
    const { g, b, q, v } = scene(); pass(g, (4.6 - 0.25) / v - 0.75); hold(g, 0.45); b.head = -9; until(g, () => b.x > q.x + 10 || !!g.run.fallen, 4); expect(g.run.fallen).toBeUndefined();
    const into = scene(); until(into.g, () => !!into.g.run.fallen, 3); expect(into.g.run.fallen!.by).toBe('bin');
  });
  it('both roads are proved: wherever they stand, the way-finder knows one over them and one past them, and each is walked on the real game', () => {
    let n = 0;
    for (const street of [...every(6)].map(([s]) => s).concat(often('roofs', 4))) for (const s of stretches(street)) { const i = s.things.findIndex(t => t.id === 'roofs'); if (i < 0) continue; n++;
      const q = s.things[i]!, all = s.things.filter(t => t.x < q.x + q.w + 0.01), pace = new Pace(s.start, street.speed); pace.setKnocks(all.filter(t => t.id === 'flowers').map(t => ({ x: t.x + FLOWERS.at, back: FLOWERS.back }))); pace.winds = windsOf(all); pace.setSlows(slowsOf(all)); if (all.some(t => t.id === 'underpass' || t.id === 'bags')) continue;
      let ways = [startFoothold(0, ownHicAt(pace, 0, street.head))], near: Meeting[] = []; for (const t of all) { near = [...near.slice(-3), meet(pace, t)]; ways = spread(ways.flatMap(f => past(pace, near, f, PROOF.margin))); }
      for (const at of ['up', 'low'] as const) { const way = ways.find(f => f.road?.at === at); expect(way, `${s.from} m, ${at}`).toBeDefined(); expect(replay(street, { ...s, things: all }, way!), `${s.from} m, ${at}`).toBeUndefined(); }
    }
    expect(n).toBeGreaterThan(4);
  });
});

describe('the film shoot', () => {
  /** A real street with a set on it, and he has just landed `before` metres in front of the mark. */
  const scene = (before = 3) => {
    for (const street of often('film')) for (const s of stretches(street)) { const set = s.things.find(t => t.id === 'film'); if (!set || set.x - before < s.start) continue;
      const g = alone(3680), b = g.run.body; g.run.street = street; g.run.live = []; g.run.seen = new Set(); b.x = set.x - before; b.clock = -9; pass(g, STEP); return { g, b, set, s, street, live: () => g.run.live.find(q => q.key === set.key)! }; }
    throw new Error('no film');
  };
  /** Over the bin in the scene, quietly. */
  const act = ({ g, b, set, street }: ReturnType<typeof scene>): void => { const v = street.speed(b.x); for (const [, at] of set.kinder ? FILM.first : FILM.then) { const wide = at === 15 ? 0.36 : 0.62; until(g, () => b.x > set.x + at - BODY.half - wide * v, 6); b.clock = -9; hold(g, at === 15 ? 0.2 : 0.36); b.head = -9; } };
  it('is quiet on set from the clap of the board, and a small hiccup is enough for the scene', () => {
    const it = scene(), { g, b, set } = it; act(it); const events = until(g, () => b.x > set.x + set.w + 0.2, 5); expect(g.run.fallen).toBeUndefined(); expect(has(events, 'film', 'end')).toBe(true); expect(it.live().take).toBe(1); expect(g.run.cut).toBeUndefined(); expect(notes(g)).toContain('note.film'); expect(g.progress.met).toContain('film');
  });
  it('a loud one in the scene, and he is back on the mark for take 2, with his metres, and nothing on the street has changed', () => {
    const it = scene(), { g, b, set, s, street } = it; until(g, () => b.x > set.x + 1, 3); const behind = g.run.live.filter(q => q.x + q.w > set.x - FILM.keeps && q.x < set.x).map(q => [q.key, q.x, q.harmless]), clear = (): void => { for (const q of g.run.live) if (q.id === 'bin' && q.x > set.x && q.x < set.x + FILM.scene) q.harmless = true; }; clear();
    until(g, () => b.x > set.x + FILM.scene + 0.2, 4); expect(g.view().obstacles.find(o => o.set)!.set).toMatchObject({ take: 1, clap: 1, quiet: 1, loud: 0 }); b.clock = -9; hold(g, 0.7); expect(g.run.cut).toBeDefined(); const far = b.x; let shut = 0;
    until(g, () => { shut = Math.max(shut, g.view().cut ?? 0); return b.x < far - 5; }, 2); expect(shut).toBeGreaterThan(0.9); expect(g.run.fallen).toBeUndefined(); expect(b.x).toBeCloseTo(set.x, 0); expect(b.flying).toBe(false); expect(far - b.x).toBeGreaterThan(9); expect(far - b.x).toBeLessThan(21); expect(g.view().dist).toBeCloseTo(b.x, 1); expect(it.live().take).toBe(2);
    pass(g, STEP); expect(g.run.live.filter(q => q.x + q.w > set.x - FILM.keeps && q.x < set.x).map(q => [q.key, q.x, q.harmless])).toEqual(behind); // as he left it
    for (const t of s.things) if (t.x > set.x && t.x < set.x + set.w && t.x < b.x + 14) expect(g.run.live.find(q => q.key === t.key)).toMatchObject({ x: t.x, hi: t.hi, harmless: false, passed: false }); expect(new Set(g.run.live.map(q => q.key)).size).toBe(g.run.live.length); // as it stood
    b.clock = -9; act(it); until(g, () => b.x > set.x + set.w + 0.2, 6); expect(g.run.fallen).toBeUndefined(); expect(it.live().take).toBe(2); expect(street.at(b.x)).toBe(s);
  });
  it('whoever falls after take 2 has walked as far as he sits, and not a metre more', () => {
    const it = scene(), { g, b, set } = it; for (const q of g.run.live) if (q.id === 'bin') q.harmless = true; until(g, () => b.x > set.x + FILM.scene + 0.2, 6); b.clock = -9; hold(g, 0.7); until(g, () => b.x < set.x + 1, 2); put(g, 'bin', b.x + 3); until(g, () => !!g.run.fallen, 3); expect(g.progress.best).toBe(Math.floor(b.x)); expect(g.view().texts.find(t => t.key === 'score')!.vars!.n).toBe(Math.floor(b.x));
  });
  it('his own hiccup, one that slips out, and a loud one before the clap spoil nothing', () => {
    for (const held of [0.1, 0.45]) { const { g, b, set } = scene(); for (const q of g.run.live) q.harmless = true; until(g, () => b.x > set.x + FILM.scene + 0.5, 6); b.clock = -9; hold(g, held); pass(g, 0.3); expect(g.run.cut, `${held}`).toBeUndefined(); }
    const { g, b, set } = scene(); until(g, () => b.x > set.x + 1, 3); b.clock = -9; hold(g, 0.7); expect(g.run.cut).toBeUndefined(); expect(b.x).toBeLessThan(set.x + FILM.scene);
  });
  it('and from the mark there is a way through the scene as well: a perfect player who has spoiled it gets past', () => {
    let n = 0; for (const street of often('film', 5)) for (const s of stretches(street)) { const set = s.things.find(t => t.id === 'film'); if (!set) continue; n++;
      const g = alone(3680), b = g.run.body, bot = createBot(g, PERFECT, 5); g.run.street = street; g.run.live = []; g.run.seen = new Set(); b.x = set.x + FILM.scene + 0.3; b.clock = -9; pass(g, STEP); hold(g, 0.6); until(g, () => b.x < set.x + 1, 2);
      until(g, () => { bot.play(); return !!g.run.fallen || b.x > set.x + set.w + 0.5; }, 12); expect(g.run.fallen?.by, `${set.x}`).toBeUndefined(); expect(g.run.live.find(q => q.key === set.key)!.take).toBe(2); }
    expect(n).toBeGreaterThan(1);
  });
});
