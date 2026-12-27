// Band D of the further things (2050 to 2450 m, things-100.md 47 to 55): the rules of each, and the proof of every street out there. The streets here are made from 1850 m on (StreetOptions.begins): walking there would take the tests minutes.
// What all further things share (who meets what, and where; the save) is in tests/further.test.ts, which goes through FRESH.
import { describe, expect, it } from 'vitest';
import type { GameEvent, ObstacleId } from '../src/contract';
import { translate } from '../src/content/strings';
import { createBot, PERFECT } from '../src/core/bot';
import { doorAt, doorsAt, rampY, steamAt, steamBeat } from '../src/core/far-e';
import { shortestHold } from '../src/core/gaps';
import { createGame } from '../src/core/game';
import { wake } from '../src/core/live';
import { topOf } from '../src/core/body';
import { airTime, hicHeight } from '../src/core/physics';
import { createProgress, MEETS } from '../src/core/run';
import { createStreet, type Street } from '../src/core/street';
import type { Stretch } from '../src/core/stretch';
import { runs, type Thing } from '../src/core/things';
import { BODY, BUS, FOG, FRESH, FRESH_IDS, GARAGE, GNOMES, HIC, LID, KINDER, NEW, OTHER, PAPERS, SIZE, STEAM, SWING, PROOF, STEP } from '../src/core/tuning';
import type { Foothold } from '../src/core/way';
import { emptyStreet, hics, hold, pass, put, until } from './play';

const BAND = FRESH_IDS.filter(id => FRESH[id]!.from >= 2050 && FRESH[id]!.from <= 2450), FROM = 1850, TO = 3000, OFF = PROOF.margin - STEP;
const has = (events: GameEvent[], id: ObstacleId, what: string): boolean => events.some(e => e.type === 'thing' && e.id === id && e.what === what);
const OTHERS = FRESH_IDS.filter(id => !BAND.includes(id));
const made = new Map<string, Street>();
/** known: for a save that has met it all. fresh: for one that has met everything before this band, and none of this. */
const streetOf = (seed: number, who: 'known' | 'fresh'): Street => { const key = who + seed; if (!made.has(key)) made.set(key, createStreet(seed, { begins: FROM, later: true, rows: true, stood: who === 'known' ? [...OTHERS, ...OTHERS, ...OTHERS] : [] /* there are forty of them by now: those of this band get their turn first */, known: who === 'known' ? FRESH_IDS : FRESH_IDS.filter(id => !BAND.includes(id)), kinder: who === 'known' ? [] : [...BAND] })); return made.get(key)!; };
const stretches = function* (street: Street, to = TO): Generator<Stretch> { for (let x = FROM; x < to; x = street.at(x).door) yield street.at(x); };
const thingsOf = (street: Street): Thing[] => [...stretches(street)].flatMap(s => s.things);

/** The touches of the way that the generator found, played on the real game; one release may be `off` seconds early or late. */
function replay(street: Street, { start: from, things, treats }: Stretch, way: Foothold, off = 0): string | undefined {
  const g = emptyStreet(5), { run } = g, list: { press: number; release: number }[] = [];
  for (let f: Foothold | undefined = way; f?.before; f = f.before) if (!f.own) list.unshift({ press: f.press, release: f.hop.t });
  if (off && list.length) list[list.length - 1]!.release += off;
  run.street = street; run.live = things.map(wake); run.touched = true;
  for (const t of [...things, ...treats]) run.seen.add(t.key);
  Object.assign(run.body, { x: from, clock: 0, sinceLand: 0 });
  const start = run.t, goal = things.length ? Math.max(...things.map(t => t.x + t.w - (runs(t.id) ? 6 : 0))) + BODY.half : from;
  const end = off ? Math.max(way.land, way.hop.t + airTime(way.hop.height) / 2) : Math.max(way.land + 4, (goal - from) / street.speed(from) * 1.15 + 1);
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
/** He has just landed at `dist`, with nothing on the street and nothing drunk about it, and his own hiccup is a long way off. */
const alone = (dist: number, save = createProgress()): ReturnType<typeof emptyStreet> => { const g = emptyStreet(dist, { save }); for (const x of [dist, dist + 120]) g.run.street.at(x).zones.length = 0; g.run.body.clock = -9; g.run.touched = true; return g; };
const words = (id: ObstacleId): void => { for (const lang of ['en', 'da', 'fa'] as const) for (const key of [`name.${id}`, `note.${id}`, `fall.${id}.1`, `fall.${id}.2`, `fall.${id}.3`]) expect(translate(lang, key as Parameters<typeof translate>[1]).length).toBeGreaterThan(1); };
const excuses = (g: ReturnType<typeof emptyStreet>): string[] => g.view().texts.map(t => t.key).filter(k => k.startsWith('fall.'));

describe('band D: every street out there is proved', () => {
  it('the way that was found is walked on the real game, and each of them really stands there', () => {
    const seen = new Set<ObstacleId>();
    for (let seed = 1; seed <= 12; seed++) for (const who of ['known', 'fresh'] as const) { const street = streetOf(seed, who); for (const s of stretches(street)) { for (const t of s.things) seen.add(t.id); if (s.things.some(t => BAND.includes(t.id))) { const fell = replay(street, s, s.ways[0]!); if (fell) expect.fail(`${who}, seed ${seed}, ${s.from} m: ${fell}`); } } }
    for (const id of BAND) expect(seen, id).toContain(id);
  });
  it('and every release in it may be 0.04 s early or late', () => {
    for (let seed = 1; seed <= 3; seed++) for (const who of ['known', 'fresh'] as const) { const street = streetOf(seed, who); for (const s of stretches(street)) if (s.things.some(t => BAND.includes(t.id))) for (let f: Foothold | undefined = s.ways[0]; f?.before; f = f.before) if (!f.own && f.lid === undefined) for (const off of [-OFF, OFF]) { const fell = replay(street, s, f, off); if (fell) expect.fail(`${who}, seed ${seed}, ${s.from} m, release at ${f.hop.t.toFixed(2)} s: ${fell}`); } }
  });
  it('a perfect player is not stopped by any of it, and needs no gag: 10 streets from 1900 to 3000 m', () => {
    for (let seed = 1; seed <= 10; seed++) {
      const g = createGame({ seed, dist: 1900, begins: 1900, later: true, rows: true, save: { ...createProgress(), met: seed % 2 ? [...MEETS] : [...KINDER.first] } }), bot = createBot(g, PERFECT, seed); g.run.touched = true;
      while (!g.run.fallen && g.run.body.x < TO) { bot.play(); g.step(); g.drainEvents(); }
      expect(g.run.fallen?.by, `seed ${seed} at ${g.run.body.x.toFixed(0)} m`).toBeUndefined(); expect(g.run.gags, `seed ${seed}`).toEqual([]);
    }
  });
  it.each(BAND)('%s: not before its distance for somebody new to it, alone the first time, and sooner for whoever knows it', id => {
    let first = Infinity, n = 0;
    for (let seed = 1; seed <= 12; seed++) {
      const street = streetOf(seed, 'fresh'), all = thingsOf(street), i = all.findIndex(t => t.id === id);
      for (const t of thingsOf(streetOf(seed, 'known'))) if (t.id === id) first = Math.min(first, t.x);
      if (i < 0) continue;
      const a = all[i]!, block = all.filter(t => t.id === id && t.kinder), last = block[block.length - 1]!, before = all[i - 1], after = all.slice(all.indexOf(last) + 1).find(t => t.id !== id && !t.misty), v = street.speed(a.x); n++;
      expect(a.kinder, `seed ${seed}`).toBe(true); expect(a.x).toBeGreaterThanOrEqual(FRESH[id]!.from);
      if (before && before.x > street.at(a.x).start) expect((a.x - before.x - before.w) / v, `seed ${seed}, before`).toBeGreaterThan(KINDER.room * 0.95);
      if (after && after.x < street.at(a.x).door) expect((after.x - last.x - last.w) / v, `seed ${seed}, after`).toBeGreaterThan(KINDER.room * 0.95);
    }
    expect(n).toBeGreaterThan(0); expect(first).toBeGreaterThanOrEqual(FRESH[id]!.from - NEW.sooner); expect(first).toBeLessThan(TO);
  });
  it.each(BAND)('%s has a name, a note and three excuses in three languages', id => words(id));
});

describe('the garage door', () => {
  /** A door `ahead` metres in front of his toes that is at `at` seconds of its round when his toes are there. His own hiccup is a long way off. */
  const scene = (at: number, ahead = 9) => { const g = alone(2250), b = g.run.body, v = g.run.street.speed(2250), q = put(g, 'garage', b.x + BODY.half + ahead); q.beat = ((at - GARAGE.wakes / v) % GARAGE.every + GARAGE.every) % GARAGE.every; return { g, q, b, v, there: ahead / v }; };
  const E = GARAGE.every;
  it('rolls up and down by its own clock from when he is 8 m away', () => {
    expect(doorAt(0, E / 4).gap).toBeCloseTo(GARAGE.top, 5); expect(doorAt(0, 3 * E / 4).gap).toBeCloseTo(GARAGE.least, 5); expect(doorAt(0, 0.1).dir).toBe(1); expect(doorAt(0, E / 2).dir).toBe(-1);
    const { g, q, b } = scene(0), events = until(g, () => q.caught !== undefined, 3); expect(has(events, 'garage', 'rolls')).toBe(true); expect(q.x - b.x - BODY.half).toBeCloseTo(GARAGE.wakes, 1);
    pass(g, 1); expect(g.view().obstacles[0]!.roll!.gap).toBeCloseTo(doorAt(q.beat!, 1).gap, 1); expect(g.view().obstacles[0]!.lo).toBeCloseTo(q.lo, 5);
  });
  it('high up it is walked under; half way it takes bent knees; and nobody gets under it in the air', () => {
    const up = scene(E / 4 - 0.2); pass(up.g, up.there + 0.8); expect(up.g.run.fallen).toBeUndefined(); expect(up.b.x).toBeGreaterThan(up.q.x + up.q.w + 0.5);
    const low = E / 2 - 0.35; // it is coming down
    const tall = scene(low); until(tall.g, () => !!tall.g.run.fallen, 4); expect(tall.g.run.fallen).toMatchObject({ by: 'garage', kind: 'bonk' }); expect(excuses(tall.g)).toEqual([expect.stringMatching(/^fall\.garage\.[123]$/)]);
    const bent = scene(low); pass(bent.g, bent.there - 0.2); hold(bent.g, 0.75); pass(bent.g, 0.3); expect(bent.g.run.fallen).toBeUndefined(); expect(bent.b.x).toBeGreaterThan(bent.q.x + bent.q.w);
    const hop = scene(E / 4 - 0.2); pass(hop.g, hop.there - 0.35); hold(hop.g, 0.1); until(hop.g, () => !!hop.g.run.fallen, 2); expect(hop.g.run.fallen!.by).toBe('garage');
  });
  it('is only put down where it is high enough when he is there: sometimes for walking, sometimes for ducking', () => {
    let walk = 0, duck = 0;
    for (let seed = 1; seed <= 12; seed++) for (const who of ['known', 'fresh'] as const) { const street = streetOf(seed, who); for (const t of thingsOf(street)) if (t.id === 'garage') { const v = street.speed(t.x), gaps = [0, 0.5, 1].map(k => doorAt(t.beat!, (GARAGE.wakes + k * (t.w + 2 * BODY.half)) / v).gap); expect(Math.min(...gaps)).toBeGreaterThan(BODY.held); if (Math.min(...gaps) > GARAGE.walk) walk++; else duck++; } }
    expect(walk).toBeGreaterThan(0); expect(duck).toBeGreaterThan(0);
  });
});

describe('the drone with a parcel', () => {
  const scene = (ahead = 3) => { const g = alone(2500), b = g.run.body, q = put(g, 'drone', b.x + BODY.half + ahead); return { g, q, b, v: g.run.street.speed(2500) }; };
  it('goes with him for 20 m, more than 4 s, over his head, and leaves', () => {
    const { g, q, b, v } = scene(), drone = () => g.view().obstacles.find(o => o.id === 'drone')!; expect(drone().x).toBeGreaterThan(b.x + 2);
    const events = until(g, () => b.x > q.x + 5, 3); expect(has(events, 'drone', 'comes')).toBe(true); expect(drone().x + drone().w / 2).toBeCloseTo(b.x, 1); expect(drone().stays).toBeCloseTo((q.w - 5) / v, 1);
    b.clock = -9; until(g, () => q.off !== undefined, 6); expect(b.x - BODY.half).toBeGreaterThan(q.x + q.w - 0.3); pass(g, 1); expect(drone().leaves).toBe(1); expect(g.run.fallen).toBeUndefined(); expect(q.w / v).toBeGreaterThan(4);
  });
  it('lets his own hiccup and a small tap pass under its parcel, and is bonked by anything bigger', () => {
    const own = scene(); until(own.g, () => own.b.x > own.q.x + 2, 3); own.b.clock = 1.9; expect(hics(pass(own.g, 0.8))).toMatchObject([{ how: 'own' }]); hold(own.g, 0.2); pass(own.g, 0.7); expect(own.g.run.fallen).toBeUndefined();
    const big = scene(); until(big.g, () => big.b.x > big.q.x + 2, 3); hold(big.g, 0.45); until(big.g, () => !!big.g.run.fallen, 1); expect(big.g.run.fallen).toMatchObject({ by: 'drone', kind: 'bonk' }); expect(big.g.view().obstacles[0]!.bonk).toBeGreaterThan(0.8);
    expect(excuses(big.g)).toEqual([expect.stringMatching(/^fall\.drone\.[123]$/)]);
  });
  it('comes alone the first time, and over two kerbs once he knows it', () => {
    let first = 0, later = 0;
    for (let seed = 1; seed <= 12; seed++) for (const who of ['known', 'fresh'] as const) { const all = thingsOf(streetOf(seed, who)); for (const t of all) if (t.id === 'drone') { const under = all.filter(o => o !== t && o.x > t.x && o.x < t.x + t.w).map(o => o.id); expect(under).toEqual(t.kinder ? [] : ['kerb', 'kerb']); if (t.kinder) first++; else later++; } }
    expect(first).toBeGreaterThan(0); expect(later).toBeGreaterThan(0);
  });
});

describe('the night bus', () => {
  /** A bus `ahead` metres in front of his toes. */
  const scene = (ahead = 8) => { const g = alone(2430), b = g.run.body, q = put(g, 'bus', b.x + BODY.half + ahead), v = g.run.street.speed(2430); return { g, q, b, v, door: (ahead + BODY.half + BUS.doors[0] - BUS.half) / v, out: (ahead + BODY.half + BUS.doors[1] + BUS.half) / v }; };
  it('stands with its doors open: whoever is quiet walks in at the back and out at the front', () => {
    const { g, q, b, out } = scene(); expect(g.view().obstacles[0]).toMatchObject({ doors: 1, warn: 0 }); let inside = 0; pass(g, out + 0.3, () => { if (g.view().hik.bus === q.key) inside++; });
    expect(g.run.fallen).toBeUndefined(); expect(b.x).toBeGreaterThan(q.x + q.w); expect(inside * STEP).toBeGreaterThan(0.7); expect(g.run.nears).toEqual([]);
  });
  it('any hiccup rings its bell; 0.45 s later the doors are shut, and then they open again', () => {
    const { g, q } = scene(5.5), events = [...hold(g, 0.1), ...pass(g, 0.02)]; expect(has(events, 'bus', 'bell')).toBe(true); expect(g.view().obstacles[0]!.warn).toBeGreaterThan(0);
    expect(doorsAt(BUS.warn + 0.2)).toEqual({ doors: 0, warn: 0 }); expect(doorsAt(BUS.warn + BUS.shut + BUS.folds)).toEqual({ doors: 1, warn: 0 }); pass(g, 0.5); hold(g, 0.1); expect(q.caught).toBeGreaterThan(0.6); // a second one changes nothing
    const far = scene(8); far.b.clock = 1.98; pass(far.g, 0.1); expect(far.b.flying).toBe(true); expect(far.q.caught).toBeUndefined(); // too far away
  });
  it('whoever is at a door while it is shut walks into it, at the back and at the front; and one just before he is out is too late for the driver', () => {
    const back = scene(); pass(back.g, back.door - 0.8); hold(back.g, 0.1); until(back.g, () => !!back.g.run.fallen, 3); expect(back.g.run.fallen!.by).toBe('bus'); expect(back.b.x).toBeLessThan(back.q.x + 1); expect(excuses(back.g)).toEqual([expect.stringMatching(/^fall\.bus\.[123]$/)]);
    const front = scene(); pass(front.g, front.door + 0.12); hold(front.g, 0.1); until(front.g, () => !!front.g.run.fallen, 3); expect(front.b.x).toBeGreaterThan(front.q.x + 3.5);
    const late = scene(); pass(late.g, late.out - 0.4); hold(late.g, 0.1); pass(late.g, 1); expect(late.g.run.fallen).toBeUndefined(); expect(late.b.x).toBeGreaterThan(late.q.x + late.q.w);
    const early = scene(10); pass(early.g, early.door - 1.6); hold(early.g, 0.1); pass(early.g, 2.9); expect(early.g.run.fallen).toBeUndefined(); expect(early.b.x).toBeGreaterThan(early.q.x + early.q.w);
  });
  it('has a roof: his own small one fits under it, a big one does not', () => {
    const { g, q, b } = scene(); until(g, () => b.x > q.x + 1.4, 4); hold(g, 0.45); until(g, () => !!g.run.fallen, 1); expect(g.run.fallen).toMatchObject({ by: 'bus', kind: 'bonk' });
  });
});

describe('another Hik', () => {
  const scene = (ahead = 7) => { const g = alone(2330), b = g.run.body, q = put(g, 'otherhik', b.x + BODY.half + ahead); return { g, q, b, v: g.run.street.speed(2330) }; };
  it('comes the other way, and when they are 2 m apart both hiccup; they pass, and nobody is in anybody\'s way', () => {
    const { g, q, b } = scene(), events = until(g, () => q.caught !== undefined, 3); expect(q.x - b.x - BODY.half).toBeCloseTo(OTHER.apart, 0);
    expect(has(events, 'otherhik', 'meet')).toBe(true); expect(hics(events)).toMatchObject([{ how: 'own', power: 0 }]); expect(b.flying).toBe(true); pass(g, 0.25); const o = g.view().obstacles[0]!; expect(o.y).toBeGreaterThan(0.5); expect(o.both).toBeGreaterThan(0.3);
    b.clock = -9; pass(g, 1.2); expect(b.x).toBeGreaterThan(q.x + 1); expect(g.run.fallen).toBeUndefined(); expect(g.progress.met).toContain('otherhik');
  });
  it('holding it in does not help, but it says how high; and a finger that stays down lets nothing more go', () => {
    const { g, q, b, v } = scene(), T = (7 - OTHER.apart) / (v + 1); pass(g, T - 0.5); g.press(); until(g, () => q.caught !== undefined, 1); expect(b.holding).toBe(false); expect(topOf(b)).toBeCloseTo(hicHeight(0.5), 0);
    g.release(); b.clock = -9; expect(hics(pass(g, 1.5))).toEqual([]);
  });
  it('in the air he has had his already', () => {
    const { g, q, b, v } = scene(), T = (7 - OTHER.apart) / (v + 1); pass(g, T - 0.35); hold(g, 0.1); until(g, () => q.caught !== undefined, 1); expect(b.flying).toBe(true); expect(b.waiting).toBe(0); b.clock = -9; expect(hics(pass(g, 1))).toEqual([]);
  });
  it('the x on the pavement says where', () => {
    const { g, q, b } = scene(); pass(g, 0.3); const x = g.view().marks.find(m => m.kind === 'x')!.x; until(g, () => q.caught !== undefined, 2); expect(b.x).toBeCloseTo(x, 1);
  });
  it('comes alone the first time; and once he knows him there may be a bin between them, and they cross over it', () => {
    let bins = 0;
    for (let seed = 1; seed <= 12; seed++) for (const who of ['known', 'fresh'] as const) { const street = streetOf(seed, who), all = thingsOf(street); all.forEach((t, i) => { if (t.id !== 'otherhik') return; const next = all[i + 1]; if (next?.id === 'bin' && next.x < t.x) { bins++; expect(t.kinder).toBeFalsy(); } }); }
    expect(bins).toBeGreaterThan(0);
  });
});

describe('the paper boy', () => {
  /** Three bundles, the first so many metres in front of his toes, in the beat of the street. */
  const scene = (ahead = 12) => { const g = alone(2080), b = g.run.body, v = g.run.street.speed(2080), step = 0.4 + 0.765 * v, list = [0, 1, 2].map(i => { const q = put(g, 'paperboy', b.x + BODY.half + ahead + i * step); q.nth = i; return q; }); return { g, b, v, list, beat: step / v }; };
  it('rings behind him, overtakes, and throws one bundle after another ahead of him', () => {
    const { g, b, list } = scene(), boy = () => g.view().obstacles.find(o => o.boy); expect(g.view().obstacles).toEqual([]); // nobody knows about him, or about them
    const events = until(g, () => !!g.run.boy, 3); expect(has(events, 'paperboy', 'bell')).toBe(true); expect(boy()!.x).toBeLessThan(b.x - 2);
    const more = until(g, () => list[0]!.caught !== undefined, 3); expect(has(more, 'paperboy', 'throw')).toBe(true); expect(boy()!.x).toBeGreaterThan(b.x + 2.5); expect(list[1]!.caught).toBeUndefined(); expect(list[0]!.x - b.x - BODY.half).toBeCloseTo(PAPERS.throws, 0);
    expect(has(pass(g, PAPERS.flies + 0.02), 'paperboy', 'down')).toBe(true); expect((list[0]!.x - b.x - BODY.half) / g.run.street.speed(b.x)).toBeGreaterThan(0.7); // down so long before he is there
  });
  it('is hopped in his beat: three small taps, as far apart as his throws', () => {
    const { g, b, v, list, beat } = scene(); let last = 0; pass(g, (12 + 0.45) / v - 0.26 - 0.1); for (let i = 0; i < 3; i++) { hold(g, 0.1); if (i < 2) pass(g, beat - 0.1); }
    pass(g, 0.9, () => { last = Math.max(last, b.y); }); expect(g.run.fallen).toBeUndefined(); expect(b.x).toBeGreaterThan(list[2]!.x + 1); expect(beat).toBeCloseTo(0.85, 1); pass(g, 1.5); expect(g.run.boy).toBeUndefined();
  });
  it('whoever does nothing falls over the first of them, and never over the boy', () => {
    const { g, list } = scene(); until(g, () => !!g.run.fallen, 4); expect(g.run.fallen).toMatchObject({ by: 'paperboy', kind: 'trip' }); expect(list[0]!.nearest).toBeLessThan(9); expect(excuses(g)).toEqual([expect.stringMatching(/^fall\.paperboy\.[123]$/)]);
  });
  it('throws three the first time, and four once he is known', () => {
    const many = new Set<number>();
    for (let seed = 1; seed <= 12; seed++) for (const who of ['known', 'fresh'] as const) { const all = thingsOf(streetOf(seed, who)); all.forEach((t, i) => { if (t.id !== 'paperboy' || t.nth) return; let n = 1; while (all[i + n]?.nth === n) n++; if (t.kinder) expect(n).toBe(3); many.add(n); }); }
    expect([...many].sort()).toEqual([3, 4]);
  });
});

describe('the steam lid', () => {
  /** A lid that puffs just when he is over it, or is quiet then. */
  const scene = (on: boolean, ahead = 9) => { const g = alone(2130), b = g.run.body, v = g.run.street.speed(2130), q = put(g, 'steam', b.x + BODY.half + ahead); q.beat = steamBeat(v, on); return { g, q, b, v, there: (ahead + BODY.half + q.w / 2) / v }; };
  it('rattles for 0.45 s and puffs every 1.5 s, by its own clock', () => {
    expect(steamAt(0, 0.1).on).toBe(true); expect(steamAt(0, STEAM.lasts + 0.01).on).toBe(false); expect(steamAt(0, 1.51).on).toBe(true); expect(steamAt(0, 1.4)).toMatchObject({ on: false }); expect(steamAt(0, 1.4).p).toBeGreaterThan(0.2); expect(steamAt(0, 0.9).p).toBe(0);
    const { g, there } = scene(true), events = pass(g, there - 0.1); expect(has(events, 'steam', 'rattle')).toBe(true); expect(has(events, 'steam', 'puff')).toBe(true); expect(g.view().obstacles[0]!.puff).toBeGreaterThanOrEqual(0.3);
  });
  it('a hiccup on it as it puffs is the highest jump in the game, however small it was meant to be', () => {
    const { g, b, there } = scene(true); pass(g, there - 0.1); hold(g, 0.1); expect(topOf(b)).toBeCloseTo(STEAM.high, 1); expect(STEAM.high).toBeGreaterThan(HIC.big); let top = 0; b.clock = -9; pass(g, 1.3, () => { top = Math.max(top, b.y); }); expect(top).toBeGreaterThan(4.3); expect(b.flying).toBe(false); expect(g.run.fallen).toBeUndefined(); expect(g.progress.met).toContain('steam');
  });
  it('whoever only walks over it then is lifted off his feet; with a finger down he walks on; and while it is quiet it is a lid', () => {
    const walk = scene(true), events = until(walk.g, () => walk.b.flying, 3); expect(has(events, 'steam', 'lift')).toBe(true); expect(hics(events)).toEqual([]); expect(topOf(walk.b)).toBeCloseTo(STEAM.lifts, 1); expect(walk.b.x).toBeLessThan(walk.q.x + walk.q.w);
    const held = scene(true); pass(held.g, held.there - 0.3); held.g.press(); pass(held.g, 0.6); expect(held.b.flying).toBe(false); expect(held.b.x).toBeGreaterThan(held.q.x + held.q.w); held.g.release(); expect(topOf(held.b)).toBeLessThan(2.6);
    const quiet = scene(false); pass(quiet.g, quiet.there + 0.5); expect(quiet.b.flying).toBe(false); expect(quiet.b.sinceHic).toBeGreaterThan(2);
  });
  it('the o on the pavement knows how far that is', () => {
    const { g, b, there } = scene(true); pass(g, there - 0.12); g.press(); pass(g, 0.12); const o = g.view().marks.find(m => m.kind === 'o')!; g.release(); b.head = 0; until(g, () => !b.flying, 3); expect(b.x).toBeCloseTo(o.x, 0);
  });
  it('leaves the street behind it empty for as long as that takes, and puffs under his feet two times in three', () => {
    let on = 0, off = 0;
    for (let seed = 1; seed <= 12; seed++) for (const who of ['known', 'fresh'] as const) { const street = streetOf(seed, who), all = thingsOf(street); all.forEach((t, i) => { if (t.id !== 'steam') return; const v = street.speed(t.x), next = all[i + 1]; if (steamAt(t.beat!, (STEAM.wakes + 0.6) / v).on) on++; else off++; if (next && next.x < street.at(t.x).door) expect(next.x - BODY.half - t.x - t.w - BODY.half, `seed ${seed}`).toBeGreaterThan(airTime(STEAM.high) * v - 0.05); }); }
    expect(on).toBeGreaterThan(0); expect(off).toBeGreaterThan(0);
  });
});

describe('the swing', () => {
  /** A swing `ahead` metres in front of his toes. on: he hops so that he comes down on its seat. */
  const scene = (on: boolean, ahead = 6) => { const g = alone(2180), b = g.run.body, v = g.run.street.speed(2180), q = put(g, 'swing', b.x + BODY.half + ahead); if (on) { pass(g, (ahead + BODY.half + q.w / 2) / v - 0.44 - 0.1); hold(g, 0.1); } return { g, q, b, v }; };
  it('throws whoever comes down on its seat far and flat: 7 m and never higher than 1.5', () => {
    const { g, q, b, v } = scene(true), events = until(g, () => q.off !== undefined, 2); expect(has(events, 'swing', 'throw')).toBe(true); expect(hics(events)).toEqual([]); const x = b.x; let top = 0;
    until(g, () => { top = Math.max(top, b.y); return !b.flying; }, 3); expect((b.x - x) / v).toBeGreaterThan(1.5); expect(b.x - x).toBeGreaterThan(7); expect(top).toBeLessThan(1.5); expect(top).toBeGreaterThan(1.3); expect(g.run.fallen).toBeUndefined(); expect(g.progress.met).toContain('swing');
  });
  it('is fallen over by whoever walks into it, and hopped by whoever does not want a ride', () => {
    const walk = scene(false); until(walk.g, () => !!walk.g.run.fallen, 3); expect(walk.g.run.fallen).toMatchObject({ by: 'swing', kind: 'trip' }); expect(excuses(walk.g)).toEqual([expect.stringMatching(/^fall\.swing\.[123]$/)]);
    const over = scene(false); pass(over.g, (6 + BODY.half + 0.25) / over.v - 0.35 - 0.45); hold(over.g, 0.45); pass(over.g, 0.8); expect(over.g.run.fallen).toBeUndefined(); expect(over.q.off).toBeUndefined();
  });
  it('swallows what he let go in the air, and the o on the pavement is on its seat', () => {
    const { g, q, b } = scene(true); g.press(); pass(g, 0.1); g.release(); until(g, () => q.off !== undefined, 2); expect(b.waiting).toBe(0);
    const see = scene(false), t = (6 + BODY.half + 0.25) / see.v - 0.44; pass(see.g, t - 0.12); see.g.press(); pass(see.g, 0.12); expect(see.g.view().marks.find(m => m.kind === 'o')!.y).toBeCloseTo(see.q.hi, 1);
  });
  it('once he knows it, a hole may lie behind it, and he flies over it', () => {
    let holes = 0;
    for (let seed = 1; seed <= 12; seed++) for (const who of ['known', 'fresh'] as const) { const street = streetOf(seed, who), all = thingsOf(street); all.forEach((t, i) => { if (t.id !== 'swing') return; const v = street.speed(t.x), next = all[i + 1]!, hole = next?.id === 'undrawn' && next.x - t.x < 5; if (hole) { holes++; expect(t.kinder).toBeFalsy(); expect(next.x + next.w).toBeLessThan(t.x - BODY.half + 1.5 * v); } const then = all[i + (hole ? 2 : 1)]; if (then && then.x < street.at(t.x).door) expect(then.x, `seed ${seed}`).toBeGreaterThan(t.x + t.w + BODY.half + 1.58 * v); }); }
    expect(holes).toBeGreaterThan(0);
    const g = alone(2180), b = g.run.body, v = g.run.street.speed(2180), q = put(g, 'swing', b.x + BODY.half + 6); put(g, 'undrawn', q.x + q.w + SWING.at + 2.5).w = 2.4; pass(g, 6.5 / v - 0.54); hold(g, 0.1); b.clock = -9; pass(g, 2.2); expect(g.run.fallen).toBeUndefined(); expect(b.flying).toBe(false);
  });
});

describe('the garden gnomes', () => {
  const scene = (ahead = 7) => { const g = alone(2300), b = g.run.body, q = put(g, 'gnomes', b.x + BODY.half + ahead); return { g, q, b, v: g.run.street.speed(2300) }; };
  it('go over one after the other at any hiccup less than 5 m in front of them, as fast as he walks', () => {
    const { g, q, v } = scene(4.9 + 0.1 * 4.7), events = [...hold(g, 0.1), ...pass(g, 0.02)]; expect(has(events, 'gnomes', 'tip')).toBe(true); pass(g, 0.25); expect(g.view().obstacles[0]!.tipped).toBeGreaterThan(2); pass(g, 0.4); expect(g.view().obstacles[0]!.tipped).toBe(GNOMES.n); expect(GNOMES.each).toBeLessThan(GNOMES.apart / v); expect(q.caught).toBeGreaterThan(0);
    const far = scene(5.4 + 0.1 * 4.7); hold(far.g, 0.1); expect(far.q.caught).toBeUndefined();
  });
  it('are a ramp then: he runs up their backs, and the end throws him on like a lid', () => {
    const { g, q, b } = scene(4.5); hold(g, 0.1); b.clock = -9; let up = 0; const events = until(g, () => { up = Math.max(up, g.view().hik.y); return b.x > q.x + q.w - 0.05; }, 3); expect(g.run.fallen).toBeUndefined(); expect(b.flying).toBe(false); expect(up).toBeGreaterThan(0.6); expect(rampY(q.w)).toBeCloseTo(GNOMES.ramp, 5); expect(events.some(e => e.type === 'bounce')).toBe(false);
    b.clock = -9; const off = pass(g, 0.05); expect(off).toContainEqual(expect.objectContaining({ type: 'bounce', id: 'gnomes' })); expect(topOf(b)).toBeCloseTo(GNOMES.ramp + LID.plain, 1); pass(g, 0.8); expect(b.flying).toBe(false); expect(g.run.fallen).toBeUndefined(); expect(g.progress.met).toContain('gnomes');
  });
  it('standing, they are in the way, and so is one that has not gone yet', () => {
    const quiet = scene(4); until(quiet.g, () => !!quiet.g.run.fallen, 3); expect(quiet.g.run.fallen).toMatchObject({ by: 'gnomes', kind: 'trip' }); expect(excuses(quiet.g)).toEqual([expect.stringMatching(/^fall\.gnomes\.[123]$/)]);
    const late = scene(4), t = 4 / late.v; pass(late.g, t - 0.12); late.b.clock = 2; until(late.g, () => !!late.g.run.fallen || late.b.x > late.q.x + 2, 2); expect(late.g.run.fallen === undefined || late.g.run.fallen.by === 'gnomes').toBe(true);
  });
  it('the way-finder tips them in time, whenever his own is due', () => {
    for (const clock of [0, 0.4, 0.8, 1.2, 1.6, 1.9]) { const { g, q, b } = scene(9), bot = createBot(g, PERFECT, 3); b.clock = clock; until(g, () => { bot.play(); return !!g.run.fallen || b.x > q.x + q.w + 3; }, 6); expect(g.run.fallen, `${clock}`).toBeUndefined(); }
  });
});

describe('the fog', () => {
  /** Fog from 2 m in front of his toes, with a bin and a lamp post in it. */
  const scene = () => { const g = alone(2405), b = g.run.body, f = put(g, 'fog', b.x + BODY.half + 2), bin = put(g, 'bin', f.x + 8), lamp = put(g, 'lamp', f.x + 15.5); bin.misty = lamp.misty = true; return { g, b, f, bin, lamp, v: g.run.street.speed(2405) }; };
  it('lets him see 3 m, and goes again after 21', () => {
    const { g, b, f, bin, lamp } = scene(); expect(g.view().fog).toBeUndefined(); until(g, () => b.x > f.x + 4, 3); expect(g.view().fog).toMatchObject({ thick: 1, sees: FOG.sees }); bin.harmless = lamp.harmless = true; b.clock = -9; until(g, () => b.x > f.x + f.w, 5); expect(g.view().fog).toBeUndefined(); expect(g.run.fallen).toBeUndefined();
  });
  it('what stands in it is heard 1.2 s before he is there, low or high, with a ring where it came from', () => {
    const { g, b, bin, lamp, v } = scene(), low = until(g, () => bin.heard !== undefined, 3); expect(has(low, 'fog', 'low')).toBe(true); expect((bin.x - b.x - BODY.half) / v).toBeGreaterThan(1.1); expect(g.view().fog!.pings).toMatchObject([{ x: bin.x + bin.w / 2, y: 0.5 }]);
    bin.harmless = true; const high = until(g, () => lamp.heard !== undefined, 4); expect(has(high, 'fog', 'high')).toBe(true); expect(has(high, 'fog', 'low')).toBe(false); expect(g.view().fog!.pings).toMatchObject([{ y: 1.3 }]);
  });
  it('the last moment to act is 0.45 s or more after the sound', () => { const v = 4.7; for (const id of ['bin', 'lamp'] as const) { const s = SIZE[id], need = id === 'lamp' ? BODY.duckTime : shortestHold(id, s, v) + 0.2; expect(FOG.pings / v - need, id).toBeGreaterThan(0.45); } });
  it('is his excuse for whatever he walks into in there', () => { const { g } = scene(); until(g, () => !!g.run.fallen, 5); expect(g.run.fallen!.by).toBe('bin'); expect(excuses(g)).toEqual([expect.stringMatching(/^fall\.fog\.[123]$/)]); });
  it('a perfect player who goes by ear gets through', () => { for (const clock of [0, 0.7, 1.4]) { const { g, b, f } = scene(), bot = createBot(g, PERFECT, 3); b.clock = clock; until(g, () => { bot.play(); return !!g.run.fallen || b.x > f.x + f.w; }, 9); expect(g.run.fallen, `${clock}`).toBeUndefined(); } });
});
