// Band I of the further things (4000 to 4950 m, things-100.md 81 to 90): the rules of each, and the proof of every street out there. The streets here are made from 3800 m on (StreetOptions.begins): walking there would take the tests minutes.
// What all further things share (who meets what, and where; the save) is in tests/further.test.ts, which goes through FRESH.
import { describe, expect, it } from 'vitest';
import type { GameEvent, ObstacleId } from '../src/contract';
import { translate } from '../src/content/strings';
import { createBot, PERFECT } from '../src/core/bot';
import { createGame } from '../src/core/game';
import { topOf } from '../src/core/body';
import { eased, vaultAt } from '../src/art/further-i';
import { lettersAt, neonBeat } from '../src/core/far-i';
import { hicHeight } from '../src/core/physics';
import { createProgress, MEETS } from '../src/core/run';
import { createStreet, type Street } from '../src/core/street';
import type { Stretch } from '../src/core/stretch';
import type { Thing } from '../src/core/things';
import { ARCADE, BODY, COLD, FRESH, FRESH_IDS, HIC, KINDER, MARATHON, MUSICIAN, NEON, NEW, OWL, PROOF, QUEUE, SCARECROW, SIZE, STEP, ZEBRA } from '../src/core/tuning';
import type { Foothold } from '../src/core/way';
import { emptyStreet, hics, hold, pass, put, replay, until } from './play';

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
    for (let seed = 13; seed <= 40 && first === Infinity; seed++) for (const t of thingsOf(streetOf(seed, 'known'))) if (t.id === id) first = Math.min(first, t.x); // what needs much room is rarer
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

describe('the owl', () => {
  const scene = (ahead = 5) => { const g = alone(4700), b = g.run.body, q = put(g, 'owl', b.x + BODY.half + ahead); return { g, b, q }; };
  it('fills up for 0.45 s and hoots, and for 5 s nothing comes by itself, no aftershock either; then as after any landing', () => {
    const { g, b, q } = scene(); b.clock = 0; const fills = until(g, () => q.caught !== undefined, 2); expect(has(fills, 'owl', 'fills')).toBe(true); expect(q.x - b.x - BODY.half).toBeCloseTo(OWL.from, 1);
    const hoot = until(g, () => b.calm !== undefined, 1), t = g.run.t; expect(has(hoot, 'owl', 'hoot')).toBe(true); expect(g.view().texts.map(x => x.key)).toContain('note.owl'); b.afters = 2; expect(hics(pass(g, OWL.lasts + 1.9))).toEqual([]); expect(b.calm).toBeUndefined();
    expect(hics(pass(g, 0.2))).toMatchObject([{ how: 'own' }]); expect(g.run.t - t).toBeCloseTo(OWL.lasts + 2.1, 1); expect(g.run.nears).toEqual([]);
  });
  it('the thumb still makes him jump, and it is his excuse as long as it lasts', () => {
    const { g, b } = scene(); until(g, () => b.calm !== undefined, 3); expect(hics(hold(g, 0.3))).toMatchObject([{ how: 'let' }]); pass(g, 1); expect(b.calm).toBeGreaterThan(3); put(g, 'bin', b.x + 2); until(g, () => !!g.run.fallen, 2); expect(excuses(g)).toEqual([expect.stringMatching(/^fall\.owl\.[123]$/)]);
  });
  it('the x knows about it', () => { const { g, b } = scene(1); b.clock = 1.3; pass(g, 0.02); const x = () => g.view().marks.filter(m => m.kind === 'x'); expect(x()).toEqual([]); });
});

describe('the cold corner', () => {
  const scene = (ahead = 3) => { const g = alone(4800), b = g.run.body, q = put(g, 'cold', b.x + BODY.half + ahead); return { g, b, q }; };
  const begins = () => { const c = scene(); until(c.g, () => c.b.calm !== undefined, 3); return c; };
  it('three breaths without a hiccup, one a second, and then two at once', () => {
    const { g, b } = begins(); pass(g, 0.02); for (const n of [1, 2, 3]) { expect(g.view().hik.breath).toMatchObject({ n }); expect(hics(pass(g, n < 3 ? 1 : 0.93))).toEqual([]); }
    expect(g.view().hik.due).toBeLessThan(0.06); expect(g.view().marks.find(m => m.kind === 'x')!.x).toBeCloseTo(b.x + 0.05 * g.run.street.speed(b.x), 0);
    const one = pass(g, 0.1); expect(hics(one)).toMatchObject([{ how: 'own' }]); expect(b.pair).toBeUndefined(); expect(b.waiting).toBe(HIC.low); expect(g.view().hik.breath).toMatchObject({ n: 3 }); expect(hics(pass(g, 0.5))).toHaveLength(1); expect(b.flying).toBe(true); pass(g, 0.6); expect(b.flying).toBe(false); expect(hics(pass(g, 1.4))).toEqual([]);
  });
  it('in the air by then, both wait for his feet; held in, there are none; and a touch between the two swallows the second', () => {
    const air = begins(); pass(air.g, 2.4); expect(hics(hold(air.g, 0.45))).toHaveLength(1); expect(hics(pass(air.g, 2))).toHaveLength(2);
    const held = begins(); pass(held.g, 2.6); held.g.press(); expect(hics(pass(held.g, 0.7))).toEqual([]); held.g.release(); expect(hics(pass(held.g, 1.5))).toHaveLength(1);
    const cut = begins(); until(cut.g, () => cut.b.flying, 4); expect(hics(hold(cut.g, 0.1))).toEqual([]); expect(cut.b.waiting).toBeGreaterThan(0); /* what the thumb let go */ expect(hics(pass(cut.g, 1.6))).toHaveLength(1);
  });
  it('the thumb has the calm to itself, and his gate ends it', () => { const { g, b } = begins(); expect(hics(hold(g, 0.3))).toMatchObject([{ how: 'let' }]); expect(b.calm).toBeGreaterThan(2); b.x = g.run.street.at(b.x).door - 8.05; pass(g, 0.1); expect(g.run.visit).toBeDefined(); expect(b.calm).toBeUndefined(); expect(b.cold).toBeUndefined(); });
});
describe('while an owl or a cold corner lasts', () => {
  it('there is something to do, and only what everybody knows; and it is over before a gate', () => {
    let n = 0; for (let seed = 1; seed <= 12; seed++) for (const who of ['known', 'fresh'] as const) { const street = streetOf(seed, who); for (const s of stretches(street)) for (const t of s.things) if (t.id === 'owl' || t.id === 'cold') { const v = street.speed(t.x), end = t.x + v * (t.id === 'owl' ? OWL.lasts : COLD.lasts), inside = s.things.filter(o => o.x > t.x + 0.1 && o.x < end); expect(end).toBeLessThan(s.door - 8); n += inside.length; for (const o of inside) expect(OWL.made, `seed ${seed}`).toContain(o.id); } }
    expect(n).toBeGreaterThan(4);
  });
});

describe('the zebra', () => {
  const scene = (ahead = 6) => { const g = alone(4300), b = g.run.body, q = put(g, 'zebra', b.x + BODY.half + ahead), v = g.run.street.speed(4300); return { g, b, q, legs: (ahead + ZEBRA.legs) / v, v }; };
  it('waits, and whoever is quiet, or holds it in until its tail is behind him, walks by', () => {
    const quiet = scene(); pass(quiet.g, 2.4); expect(quiet.g.run.fallen).toBeUndefined(); expect(quiet.g.run.nears).toEqual([]); expect(quiet.g.progress.met).toContain('zebra'); expect(quiet.g.view().texts.map(t => t.key)).toContain('note.zebra');
    const held = scene(); pass(held.g, held.legs - ZEBRA.hears / held.v - 0.15); expect(held.g.view().obstacles[0]!.act).toBeGreaterThan(0.3); hold(held.g, 0.8); pass(held.g, 1); expect(held.g.run.fallen).toBeUndefined();
    const before = scene(); pass(before.g, before.legs - ZEBRA.hears / before.v - 0.2); hold(before.g, 0.1); pass(before.g, 1); expect(before.g.run.fallen).toBeUndefined(); // in the air behind it: he has had his
  });
  it('kicks the air and his hat at any hiccup behind it, his own too', () => {
    const { g, legs, v } = scene(); pass(g, legs - ZEBRA.hears / v + 0.05); hold(g, 0.1); expect(g.run.fallen).toMatchObject({ by: 'zebra', kind: 'bonk' }); pass(g, 0.2); expect(g.view().obstacles[0]!.kick).toBeGreaterThan(0.3); expect(g.run.hatOff).toBeGreaterThan(0); expect(excuses(g)).toEqual([expect.stringMatching(/^fall\.zebra\.[123]$/)]);
    const own = scene(); pass(own.g, own.legs - ZEBRA.hears / own.v + 0.1); own.b.clock = 1.99; pass(own.g, 0.1); expect(own.g.run.fallen?.by).toBe('zebra');
    const far = scene(); pass(far.g, 0.3); hold(far.g, 0.1); pass(far.g, 0.4); expect(far.g.run.fallen).toBeUndefined();
  });
});

describe('chewing gum', () => {
  const scene = (ahead = 3) => { const g = alone(4600), b = g.run.body, q = put(g, 'gum', b.x + ahead); return { g, b, q }; };
  const trodden = () => { const c = scene(); until(c.g, () => !!c.b.gum, 2); return c; };
  it('is trodden in, and the next hiccup starts 0.2 s late, once', () => {
    const { g, b } = trodden(); pass(g, 0.2); expect(g.view().obstacles[0]!.gum!.foot.x).toBeGreaterThan(0.5); const one = hold(g, 0.3); expect(hics(one)).toEqual([]); expect(has(one, 'gum', 'tight')).toBe(true); expect(b.flying).toBe(false);
    expect(hics(pass(g, 0.18))).toEqual([]); const out = pass(g, 0.04); expect(hics(out)).toMatchObject([{ how: 'let' }]); expect(topOf(b)).toBeCloseTo(hicHeight(0.3), 1); pass(g, 0.1); expect(g.view().obstacles[0]!.gum!.snap).toBeGreaterThan(0); until(g, () => !b.flying, 2); expect(hics(hold(g, 0.1))).toHaveLength(1);
  });
  it('his own is late too, and he feels it coming until it does', () => { const { g, b } = trodden(); b.clock = 1.95; expect(g.view().hik.due).toBeCloseTo(0.25, 1); expect(hics(pass(g, 0.23))).toEqual([]); expect(hics(pass(g, 0.05))).toMatchObject([{ how: 'own' }]); expect(b.flying).toBe(true); });
  it('the o knows, a touch in between changes nothing, and a hop over it is free of it', () => {
    const { g, b } = trodden(); g.press(); pass(g, 0.4); const o = g.view().marks.find(m => m.kind === 'o')!; g.release(); hold(g, 0.05); until(g, () => b.flying, 1); until(g, () => !b.flying, 2); expect(b.x).toBeCloseTo(o.x, 1);
    const over = scene(); pass(over.g, 0.35); hold(over.g, 0.15); pass(over.g, 1); expect(over.b.gum).toBeUndefined(); expect(over.q.harmless).toBe(false);
  });
});

describe('the queue at the bakery', () => {
  const scene = (ahead = 5) => { const g = alone(4980), b = g.run.body, q = put(g, 'queue', b.x + BODY.half + ahead), v = g.run.street.speed(4980); return { g, b, q, v }; };
  it('is joined by whoever comes on his feet: slowly, and nothing ends', () => {
    const { g, b, q, v } = scene(2); const events = until(g, () => b.x > q.x + 0.5, 2); expect(has(events, 'queue', 'join')).toBe(true); const x = b.x; pass(g, 0.5); expect(b.x - x).toBeCloseTo(0.5 * v * QUEUE.slow, 1); expect(g.view().obstacles[0]!.queue!.join).toBe(1);
    const t = g.run.t; b.clock = -9; until(g, () => b.x > q.x + q.w, 4); expect(g.run.t - t).toBeGreaterThan(1); pass(g, 0.02); expect(g.view().texts.map(o => o.key)).toContain('note.queue'); expect(g.run.fallen).toBeUndefined(); expect(g.run.nears).toEqual([]);
  });
  it('a hiccup in it jumps the queue, at his own pace, and they tut', () => { const { g, b, q, v } = scene(2); until(g, () => b.x > q.x + 0.5, 2); b.clock = -9; const events = [...hold(g, 0.3), ...pass(g, 0.1)], x = b.x; expect(has(events, 'queue', 'tut')).toBe(true); pass(g, 0.3); expect(b.x - x).toBeCloseTo(0.3 * v, 1); expect(g.view().obstacles[0]!.queue!.tut).toBe(1); });
  it('one long hiccup goes over all six', () => { const { g, b, q, v } = scene(); pass(g, (5 + BODY.half) / v - 0.09 - 0.89); hold(g, 0.89); const events = until(g, () => !b.flying, 2); expect(b.x).toBeGreaterThan(q.x + q.w); expect(has(events, 'queue', 'tut')).toBe(true); expect(has(events, 'queue', 'join')).toBe(false); expect(q.harmless).toBe(false); });
});

describe('the neon sign', () => {
  const scene = (which: number) => { const g = alone(4310), b = g.run.body, v = g.run.street.speed(4310), q = put(g, 'neon', b.x + BODY.half + 13); q.beat = neonBeat(v, which); return { g, b, q, v, H: (13 + NEON.at[0] - NEON.wide[0] / 2) / v }; };
  it('lets go of its letters in a beat: a flicker of 0.45 s, and down', () => {
    const at = (t: number) => lettersAt(2, t + 1e-9); expect(at(1.2)[0]).toEqual({ flick: 0, drop: 0, y: NEON.up }); expect(at(1.6)[0]!.flick).toBeGreaterThan(0.5); expect(at(2)[0]).toMatchObject({ drop: 1 }); expect(at(2)[1]!.drop).toBe(0); expect(at(2 + NEON.every)[1]!.drop).toBe(1); expect(at(2 + 2 * NEON.every)[2]!.drop).toBe(1);
    const { g, H } = scene(0), events = pass(g, H - 0.2); expect(has(events, 'neon', 'flick')).toBe(true); expect(has(events, 'neon', 'down')).toBe(true); expect(g.view().obstacles[0]!.neon!.drop).toEqual([1, 0, 0]);
  });
  it('the H is down: a small hop, and the others come down behind him. H and I are down: a longer one. None is: he walks', () => {
    const one = scene(0); pass(one.g, one.H - 0.42); hold(one.g, 0.25); pass(one.g, 1); expect(one.g.run.fallen).toBeUndefined(); expect(one.b.x).toBeGreaterThan(one.q.x + one.q.w); pass(one.g, 0.3); expect(one.g.view().obstacles[0]?.neon?.drop[1] ?? 1).toBeGreaterThan(0);
    const two = scene(1); pass(two.g, two.H - 0.8); hold(two.g, 0.62); pass(two.g, 1); expect(two.g.run.fallen).toBeUndefined();
    const none = scene(2); pass(none.g, none.H + 0.9); expect(none.g.run.fallen).toBeUndefined(); expect(none.g.run.nears).toEqual([]);
  });
  it('one that is down is stumbled over, and one that falls bonks', () => {
    const trip = scene(1); until(trip.g, () => !!trip.g.run.fallen, 5); expect(trip.g.run.fallen).toMatchObject({ by: 'neon', kind: 'trip' }); expect(excuses(trip.g)).toEqual([expect.stringMatching(/^fall\.neon\.[123]$/)]);
    const bonk = scene(0); bonk.q.beat! += 0.5; until(bonk.g, () => !!bonk.g.run.fallen, 5); expect(bonk.g.run.fallen).toMatchObject({ by: 'neon', kind: 'bonk' });
  });
  it('is only put down where each letter is either down or still up when he is there, and the first time it is the small hop', () => {
    const seen = new Set<number>(); for (let seed = 1; seed <= 12; seed++) for (const who of ['known', 'fresh'] as const) { const street = streetOf(seed, who); for (const t of thingsOf(street)) if (t.id === 'neon') { const v = street.speed(t.x), which = NEON.lands.findIndex((_, i) => Math.abs(neonBeat(v, i) - t.beat!) < 0.05); expect(which).toBeGreaterThanOrEqual(0); seen.add(which); if (t.kinder) expect(which).toBe(0); } } expect(seen.size).toBeGreaterThan(1);
  });
});

describe('the marathon', () => {
  it('is thirty runners in six bunches, and there is time to come down between them', () => {
    let n = 0; for (let seed = 1; seed <= 12; seed++) for (const who of ['known', 'fresh'] as const) { const street = streetOf(seed, who), all = thingsOf(street), first = all.filter(t => t.id === 'marathon' && t.nth === 0); for (const a of first) { const i = all.indexOf(a), six = all.slice(i, i + 6); n++; expect(six.map(t => t.nth)).toEqual([0, 1, 2, 3, 4, 5]); const v = street.speed(a.x); for (let k = 1; k < 6; k++) expect((six[k]!.x - six[k - 1]!.x) / v).toBeGreaterThan(1.75); expect(six[1]!.kinder).toBeUndefined(); } }
    expect(n).toBeGreaterThan(3); expect(6 * MARATHON.bunch).toBe(30); expect(SIZE.marathon.w).toBeCloseTo(0.5 + (MARATHON.bunch - 1) * MARATHON.apart, 5);
  });
  it('comes towards him, is hopped, and looks up; whoever meets a runner sits down, and they run on', () => {
    const g = alone(4030), b = g.run.body, q = put(g, 'marathon', b.x + BODY.half + 8), v = g.run.street.speed(4030); q.nth = 0; const come = pass(g, 0.3); expect(has(come, 'marathon', 'come')).toBe(true); expect(g.view().texts.map(t => t.key)).toContain('seen.marathon');
    const meets = (q.x - b.x - BODY.half) / (v + 1); pass(g, meets - 0.17 - 0.75); hold(g, 0.75); pass(g, 0.45); expect(g.view().obstacles[0]!.awe).toBeGreaterThan(0.5); pass(g, 0.8); expect(g.run.fallen).toBeUndefined();
    const into = alone(4030), r = put(into, 'marathon', into.run.body.x + 6); until(into, () => !!into.run.fallen, 3); expect(into.run.fallen!.by).toBe('marathon'); const x = r.x; pass(into, 0.5); expect(r.x).toBeCloseTo(x - 0.5, 1); expect(excuses(into)).toEqual([expect.stringMatching(/^fall\.marathon\.[123]$/)]);
  });
});

describe('the arcade', () => {
  it('is only a matter of drawing: the rules in there are as on the pavement, and it is over before a gate', () => {
    const g = alone(4180), b = g.run.body, q = put(g, 'arcade', b.x + 1), v = g.run.street.speed(4180); const up = until(g, () => b.x > q.x + 3, 2); expect(has(up, 'arcade', 'up')).toBe(true); expect(g.view().obstacles[0]).toMatchObject({ id: 'arcade', w: ARCADE.long });
    const x = b.x; hold(g, 0.3); pass(g, 0.2); expect(topOf(b)).toBeCloseTo(hicHeight(0.3), 1); expect(b.x - x).toBeCloseTo(0.5 * v, 1); b.clock = -9; const down = until(g, () => b.x > q.x + ARCADE.long + 0.1, 5); expect(has(down, 'arcade', 'down')).toBe(true); expect(g.view().texts.map(t => t.key)).toContain('note.arcade'); expect(g.run.fallen).toBeUndefined();
    const hit = alone(4180); put(hit, 'arcade', hit.run.body.x + 1); put(hit, 'bin', hit.run.body.x + 10); until(hit, () => !!hit.run.fallen, 5); expect(hit.run.fallen!.by).toBe('bin'); expect(excuses(hit)).toEqual([expect.stringMatching(/^fall\.arcade\.[123]$/)]);
  });
  it('he comes up on a strip of pavement that turns over once, walks on the ceiling, and comes down on another', () => {
    const L = ARCADE.long; expect(vaultAt(L, -0.1)).toEqual({ y: 0, turn: 1 }); expect(vaultAt(L, ARCADE.ribbon / 2).turn).toBeCloseTo(0, 5); for (const x of [ARCADE.ribbon, L / 2, L - ARCADE.ribbon]) { expect(vaultAt(L, x).y).toBeCloseTo(ARCADE.up, 5); expect(vaultAt(L, x).turn).toBeCloseTo(-1, 5); } expect(vaultAt(L, L + 0.1)).toEqual({ y: 0, turn: 1 });
    expect(eased(1.5)).toBe(1.5); expect(eased(HIC.high) + BODY.stand).toBeLessThan(ARCADE.up); // the highest one of an ordinary hold does not go through the pavement
  });
  it('what stands in there is plain, is on the ceiling, and nothing stands on the strips', () => {
    let n = 0; for (let seed = 1; seed <= 12; seed++) for (const who of ['known', 'fresh'] as const) { const street = streetOf(seed, who); for (const s of stretches(street)) for (const t of s.things) if (t.id === 'arcade') { const end = t.x + ARCADE.long; expect(end).toBeLessThan(s.door - 8); for (const o of s.things) if (o !== t && o.x + o.w > t.x && o.x < end) { n++; expect(ARCADE.made).toContain(o.id); expect(o.x).toBeGreaterThan(t.x + ARCADE.ribbon); expect(o.x + o.w).toBeLessThan(end - ARCADE.ribbon); } } }
    expect(n).toBeGreaterThan(3);
  });
});
