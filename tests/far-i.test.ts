// Band I of the further things (4000 to 4950 m, things-100.md 81 to 90): the rules of each, and the proof of every street out there. The streets here are made from 3800 m on (StreetOptions.begins): walking there would take the tests minutes.
// What all further things share (who meets what, and where; the save) is in tests/further.test.ts, which goes through FRESH.
import { describe, expect, it } from 'vitest';
import type { GameEvent, ObstacleId } from '../src/contract';
import { translate } from '../src/content/strings';
import { createBot, PERFECT } from '../src/core/bot';
import { createGame } from '../src/core/game';
import { createProgress, MEETS } from '../src/core/run';
import { createStreet, type Street } from '../src/core/street';
import type { Stretch } from '../src/core/stretch';
import type { Thing } from '../src/core/things';
import { BODY, FRESH, FRESH_IDS, KINDER, MUSICIAN, NEW, PROOF, SCARECROW, STEP } from '../src/core/tuning';
import type { Foothold } from '../src/core/way';
import { emptyStreet, hold, pass, put, replay, until } from './play';

const BAND = FRESH_IDS.filter(id => FRESH[id]!.from >= 4000 && FRESH[id]!.from <= 4950), FROM = 3800, TO = 5100, OFF = PROOF.margin - STEP;
const has = (events: GameEvent[], id: ObstacleId, what: string): boolean => events.some(e => e.type === 'thing' && e.id === id && e.what === what);
const OTHERS = FRESH_IDS.filter(id => !BAND.includes(id));
const made = new Map<string, Street>();
/** known: for a save that has met it all. fresh: for one that has met everything before this band, and none of this. */
const streetOf = (seed: number, who: 'known' | 'fresh'): Street => { const key = who + seed; if (!made.has(key)) made.set(key, createStreet(seed, { begins: FROM, later: true, rows: true, stood: who === 'known' ? [...OTHERS, ...OTHERS, ...OTHERS] : [] /* there are forty of them by now: those of this band get their turn first */, known: who === 'known' ? FRESH_IDS : FRESH_IDS.filter(id => !BAND.includes(id)), kinder: who === 'known' ? [] : [...BAND] })); return made.get(key)!; };
const stretches = function* (street: Street, to = TO): Generator<Stretch> { for (let x = FROM; x < to; x = street.at(x).door) yield street.at(x); };
const thingsOf = (street: Street): Thing[] => [...stretches(street)].flatMap(s => s.things);

/** He has just landed at `dist`, with nothing on the street and nothing drunk about it, and his own hiccup is a long way off. */
const alone = (dist: number, save = createProgress()): ReturnType<typeof emptyStreet> => { const g = emptyStreet(dist, { save }); for (const x of [dist, dist + 120]) g.run.street.at(x).zones.length = 0; g.run.body.clock = -9; g.run.touched = true; return g; };
const words = (id: ObstacleId): void => { for (const lang of ['en', 'da', 'fa'] as const) for (const key of [`name.${id}`, `note.${id}`, `fall.${id}.1`, `fall.${id}.2`, `fall.${id}.3`]) expect(translate(lang, key as Parameters<typeof translate>[1]).length).toBeGreaterThan(1); };
const excuses = (g: ReturnType<typeof emptyStreet>): string[] => g.view().texts.map(t => t.key).filter(k => k.startsWith('fall.'));

describe('band I: every street out there is proved', () => {
  it('the way that was found is walked on the real game, and each of them really stands there', () => {
    const seen = new Set<ObstacleId>();
    for (let seed = 1; seed <= 12; seed++) for (const who of ['known', 'fresh'] as const) { const street = streetOf(seed, who); for (const s of stretches(street)) { for (const t of s.things) seen.add(t.id); if (s.things.some(t => BAND.includes(t.id))) { const fell = replay(street, s, s.ways[0]!); if (fell) expect.fail(`${who}, seed ${seed}, ${s.from} m: ${fell}`); } } }
    for (const id of BAND) expect(seen, id).toContain(id);
  });
  it('and every release in it may be 0.04 s early or late', () => {
    for (let seed = 1; seed <= 3; seed++) for (const who of ['known', 'fresh'] as const) { const street = streetOf(seed, who); for (const s of stretches(street)) if (s.things.some(t => BAND.includes(t.id))) for (let f: Foothold | undefined = s.ways[0]; f?.before; f = f.before) if (!f.own && f.lid === undefined) for (const off of [-OFF, OFF]) { const fell = replay(street, s, f, off); if (fell) expect.fail(`${who}, seed ${seed}, ${s.from} m, release at ${f.hop.t.toFixed(2)} s: ${fell}`); } }
  });
  it('a perfect player is not stopped by any of it, and needs no gag: 10 streets from 3900 to 5100 m', () => {
    for (let seed = 1; seed <= 10; seed++) {
      const g = createGame({ seed, dist: 3900, begins: 3900, later: true, rows: true, save: { ...createProgress(), met: seed % 2 ? [...MEETS] : [...KINDER.first] } }), bot = createBot(g, PERFECT, seed); g.run.touched = true;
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

describe('the scarecrow', () => {
  it('is greeted as he comes by, and nothing of it is in his way', () => {
    const g = alone(4860), b = g.run.body, q = put(g, 'scarecrow', b.x + BODY.half + 6); expect(g.view().obstacles[0]!.greet).toBeUndefined();
    const events = until(g, () => q.caught !== undefined, 2); expect(has(events, 'scarecrow', 'greet')).toBe(true); expect(q.x - b.x - BODY.half).toBeCloseTo(SCARECROW.sees, 1); pass(g, 0.6); expect(g.view().obstacles[0]!.greet).toBe(1);
    pass(g, 1); expect(b.x).toBeGreaterThan(q.x + q.w); expect(g.run.fallen).toBeUndefined(); expect(g.view().texts.map(t => t.key)).toContain('note.scarecrow'); expect(g.progress.met).toContain('scarecrow'); expect(g.run.nears).toEqual([]);
  });
});

describe('the street musician', () => {
  const scene = () => { const g = alone(4500), b = g.run.body, q = put(g, 'musician', b.x + BODY.half + 4); return { g, b, q }; };
  const him = (g: ReturnType<typeof emptyStreet>) => g.view().obstacles.find(o => o.busker?.on);
  it('takes a breath, falls in behind him, and stays there until he falls', () => {
    const { g, b, q } = scene(), events = until(g, () => !!g.run.busker, 3); expect(has(events, 'musician', 'breath')).toBe(true); expect(has(events, 'musician', 'joins')).toBe(true); expect(b.x).toBeGreaterThan(q.x + q.w);
    pass(g, 1.5); expect(him(g)!.x + him(g)!.w).toBeLessThan(b.x - BODY.half + 0.01); expect(him(g)!.x).toBeCloseTo(b.x - MUSICIAN.behind, 1); expect(g.run.fallen).toBeUndefined(); expect(g.view().texts.map(t => t.key)).toContain('note.musician');
    put(g, 'bin', b.x + 2); until(g, () => !!g.run.fallen, 2); expect(excuses(g)).toEqual([expect.stringMatching(/^fall\.musician\.[123]$/)]); pass(g, 1); expect(him(g)!.busker!.stop).toBe(1); const x = him(g)!.x; pass(g, 0.5); expect(him(g)!.x).toBeCloseTo(x, 2);
  });
  it('a hiccup makes him glad, and there is only one of him', () => {
    const { g, b } = scene(); put(g, 'musician', b.x + 9); until(g, () => !!g.run.busker, 3); pass(g, 2.5); hold(g, 0.1); pass(g, 0.2); expect(him(g)!.busker!.glad).toBeGreaterThan(0.5); expect(g.view().obstacles.filter(o => o.busker?.on)).toHaveLength(1);
  });
});
