// The slow ones. `npm run test:long`
import { describe, expect, it } from 'vitest';
import { CLUMSY, createBot, PERFECT } from '../../src/core/bot';
import { createGame, type Game } from '../../src/core/game';
import { createStreet, type Street } from '../../src/core/street';
import { airTime, ownEvery } from '../../src/core/physics';
import type { ObstacleId } from '../../src/contract';
import { createProgress, MEETS } from '../../src/core/run';
import { BAND_H_IDS, BODY, FRESH, FRESH_IDS, HIC, LID, PROOF, SIZE, STEP } from '../../src/core/tuning';
import type { Stretch } from '../../src/core/stretch';
import type { Foothold } from '../../src/core/way';
import { emptyStreet, metAll, pass, play, put } from '../play';
import { wake } from '../../src/core/live';
import { runs } from '../../src/core/things';

const OFF = PROOF.margin - STEP; // the real game goes in steps

const PATIENCE = 6, TOWARDS = 6; // seconds after the last landing (further out there are things that he only walks past, or sits on); metres that the jogger comes towards him

/** Three streets in four are for somebody who knows the way, with rows to ride on. */
const streetOf = (seed: number): Street => createStreet(seed, seed % 4 ? { later: true, rows: true } : {});

/** The touches of the way that the generator says it has found, in seconds since the landing. */
function touches(way: Foothold): { press: number; release: number }[] {
  const list: { press: number; release: number }[] = [];
  for (let f: Foothold | undefined = way; f?.before; f = f.before) if (!f.own) list.unshift({ press: f.press, release: f.hop.t - (f.hop.late ?? 0) });
  return list;
}

/** Plays them on the real game, from the landing on. `off`: the last release is so many seconds early or late, and we look until `lasts`. */
function replay(street: Street, { start: from, things, treats }: Stretch, way: Foothold, off = 0, lasts = way.hop.t + airTime(way.hop.height) / 2): string | undefined {
  const g = emptyStreet(5), { run } = g, list = touches(way), last = list[list.length - 1];
  if (off && last) last.release += off;
  run.street = street; run.live = things.map(wake); run.touched = true;
  for (const t of [...things, ...treats]) run.seen.add(t.key); // he drinks nothing on the way
  Object.assign(run.body, { x: from, clock: from > 0 ? street.head : 0, sinceLand: 0 }); // behind a door his own hic is already on its way, as visit.ts has it and the generator reckons
  const start = run.t, goal = things.length ? Math.max(...things.map(t => t.x + t.w - (runs(t.id) ? TOWARDS : 0))) + BODY.half : from;
  const end = off ? lasts : Math.max(way.land + PATIENCE, (goal - from) / street.speed(from) * 1.15 + 1); // what is only walked through (a parrot, a letterbox, a wheelbarrow of leaves) can stand long after the last landing
  for (let down = false; run.t - start < end && !run.fallen; g.step()) {
    const t = run.t - start, next = list[0];
    if (next && !down && t >= next.press) { g.press(); down = true; }
    if (next && down && t >= next.release) { g.release(); down = false; list.shift(); }
    if (!off && !next && run.body.x > goal) return undefined; // past everything
  }
  if (run.gags.length) return `${run.gags[0]} at ${run.body.x.toFixed(1)} m, and a way through needs no gag`;
  if (run.fallen) return `${run.fallen.by} at ${run.body.x.toFixed(1)} m`;
  return off ? undefined : `stopped at ${run.body.x.toFixed(1)} m, before ${goal.toFixed(1)} m`;
}
const stretches = function* (street: Street, from = 0, to = 1500): Generator<Stretch> {
  for (let x = from; x < to; x = street.at(x).door) yield street.at(x);
};

describe('there is always a way through', () => {
  it('two hundred streets to 1500 m: the way that was found is walked on the real game, and he does not fall', () => {
    for (let seed = 1; seed <= 200; seed++) {
      const street = streetOf(seed);
      for (const s of stretches(street)) { const fell = replay(street, s, s.ways[0]!); if (fell) expect.fail(`seed ${seed}, ${s.from} m: ${fell}`); }
    }
  }, 900_000);
  it('and every single release may be 0.04 s early or late', () => {
    for (let seed = 1; seed <= 8; seed++) {
      const street = streetOf(seed);
      for (const s of stretches(street)) for (let f: Foothold | undefined = s.ways[0], ride = 0; f?.before; f = f.before) {
        if (f.lid !== undefined) ride ||= f.land; // the whole ride has to work
        if (!f.own) for (const off of [-OFF, OFF]) { const fell = replay(street, s, f, off, ride || undefined); if (fell) expect.fail(`seed ${seed}, ${s.from} m, release at ${f.hop.t.toFixed(2)} s: ${fell}`); }
        if (!f.own) ride = 0;
      }
    }
  }, 900_000); // like the one above: two minutes on a good machine of GitHub's, six on a slow one
  it('further out, from 1500 to 2200 m, for a save that has met everything and for one to whom some of it is new: sixty streets, also 0.04 s early and late', () => {
    const wrong: string[] = []; // all of them at once: it takes a while
    for (let seed = 1; seed <= 60; seed++) {
      const street = createStreet(seed, { later: true, rows: true, known: FRESH_IDS, ...(seed % 2 ? {} : { kinder: FRESH_IDS.filter((id, i) => FRESH[id]!.from >= 1500 && i % 2 === seed / 2 % 2) }) });
      for (const s of stretches(street, 1500, 2200)) {
        const fell = replay(street, s, s.ways[0]!); if (fell) { wrong.push(`seed ${seed}, ${s.from} m: ${fell}`); continue; }
        for (let f: Foothold | undefined = s.ways[0], ride = 0; f?.before; f = f.before) {
          if (f.lid !== undefined) ride ||= f.land;
          if (!f.own) for (const off of [-OFF, OFF]) { const late = replay(street, s, f, off, ride || undefined); if (late) wrong.push(`seed ${seed}, ${s.from} m, release at ${f.hop.t.toFixed(2)} s: ${late}`); }
          if (!f.own) ride = 0;
        }
      }
    }
    expect(wrong).toEqual([]);
  }, 1_800_000);
});

describe('and far out, from 1950 to 3000 m, where the things of band D stand', () => { // made from there on: the way there would take an hour
  const far = FRESH_IDS.filter(id => FRESH[id]!.from >= 2000), others = FRESH_IDS.filter(id => !far.includes(id));
  /** One in three for a save that has met none of them, one that knows them and gets them often, and one like any other. */
  const farStreet = (seed: number): Street => createStreet(seed, { begins: 1950, later: true, rows: true, known: seed % 3 ? FRESH_IDS : others, kinder: seed % 3 ? [] : far, stood: seed % 3 === 1 ? [...others, ...others, ...others] : [] });
  const there = function* (street: Street): Generator<Stretch> { for (let x = 1950; x < 3000; x = street.at(x).door) yield street.at(x); };
  it('sixty streets: the way that was found is walked, and all of them really stand there', () => {
    const seen = new Set<string>();
    for (let seed = 1; seed <= 60; seed++) { const street = farStreet(seed); for (const s of there(street)) { for (const t of s.things) seen.add(t.id); const fell = replay(street, s, s.ways[0]!); if (fell) expect.fail(`seed ${seed}, ${s.from} m: ${fell}`); } }
    for (const id of far) expect(seen, id).toContain(id);
  });
  it('and every single release may be 0.04 s early or late', () => {
    for (let seed = 1; seed <= 9; seed++) { const street = farStreet(seed); for (const s of there(street)) for (let f: Foothold | undefined = s.ways[0], ride = 0; f?.before; f = f.before) { if (f.lid !== undefined) ride ||= f.land; if (!f.own) for (const off of [-OFF, OFF]) { const fell = replay(street, s, f, off, ride || undefined); if (fell) expect.fail(`seed ${seed}, ${s.from} m, release at ${f.hop.t.toFixed(2)} s: ${fell}`); } if (!f.own) ride = 0; } }
  });
  it('a perfect player is not stopped there: 60 streets', () => {
    for (let seed = 1; seed <= 60; seed++) {
      const g = createGame({ seed, dist: 1950, begins: 1950, later: true, rows: true, save: seed % 2 ? { ...metAll(), met: [...MEETS] } : metAll() }), bot = createBot(g, PERFECT, seed); g.run.touched = true;
      while (!g.run.fallen && g.run.body.x < 3000) { bot.play(); g.step(); g.drainEvents(); }
      expect(g.run.fallen?.by, `seed ${seed} at ${g.run.body.x.toFixed(0)} m`).toBeUndefined(); expect(g.run.gags, `seed ${seed}`).toEqual([]);
    }
  });
});
describe('and for masters, from 3800 to 5100 m, where the things of band I stand', () => { // made from there on: the way there would take an hour
  const far = FRESH_IDS.filter(id => FRESH[id]!.from >= 4000 && FRESH[id]!.from < 5000), others = FRESH_IDS.filter(id => !far.includes(id));
  /** One in three for a save that has met none of them, one that knows them and gets them often, and one like any other. */
  const farStreet = (seed: number): Street => createStreet(seed, { begins: 3800, later: true, rows: true, known: seed % 3 ? FRESH_IDS : FRESH_IDS.filter(id => !far.includes(id)), kinder: seed % 3 ? [] : far, stood: seed % 3 === 1 ? [...others, ...others, ...others] : [] });
  const there = function* (street: Street): Generator<Stretch> { for (let x = 3800; x < 5100; x = street.at(x).door) yield street.at(x); };
  it('forty streets: the way that was found is walked, and all of them really stand there', () => {
    const seen = new Set<string>();
    for (let seed = 1; seed <= 40; seed++) { const street = farStreet(seed); for (const s of there(street)) { for (const t of s.things) seen.add(t.id); const fell = replay(street, s, s.ways[0]!); if (fell) expect.fail(`seed ${seed}, ${s.from} m: ${fell}`); } }
    for (const id of far) expect(seen, id).toContain(id);
  });
  it('and every single release may be 0.04 s early or late', () => {
    for (let seed = 1; seed <= 9; seed++) { const street = farStreet(seed); for (const s of there(street)) for (let f: Foothold | undefined = s.ways[0], ride = 0; f?.before; f = f.before) { if (f.lid !== undefined) ride ||= f.land; if (!f.own) for (const off of [-OFF, OFF]) { const fell = replay(street, s, f, off, ride || undefined); if (fell) expect.fail(`seed ${seed}, ${s.from} m, release at ${f.hop.t.toFixed(2)} s: ${fell}`); } if (!f.own) ride = 0; } }
  });
  it('a perfect player is not stopped there: 40 streets', () => {
    for (let seed = 1; seed <= 40; seed++) {
      const g = createGame({ seed, dist: 3800, begins: 3800, later: true, rows: true, save: seed % 2 ? { ...metAll(), met: [...MEETS] } : metAll() }), bot = createBot(g, PERFECT, seed); g.run.touched = true;
      while (!g.run.fallen && g.run.body.x < 5100) { bot.play(); g.step(); g.drainEvents(); }
      expect(g.run.fallen?.by, `seed ${seed} at ${g.run.body.x.toFixed(0)} m`).toBeUndefined(); expect(g.run.gags, `seed ${seed}`).toEqual([]);
    }
  });
});

describe('band G, from 3000 to 3800 m', () => {
  const G: ObstacleId[] = ['wedding', 'crystal', 'sweeper', 'drawbridge', 'snail', 'torch', 'yesterday', 'moles'];
  /** Half of them for a save that has met everything, half for one to whom all of band G is new. The street begins just before it. */
  const far = (seed: number): Street => createStreet(seed, { later: true, rows: true, begins: 2850, known: seed % 2 ? FRESH_IDS : FRESH_IDS.filter(id => !G.includes(id)), kinder: seed % 2 ? [] : [...G] });
  it('eighty streets: the way that was found is walked on the real game, and every release may be 0.04 s early or late', () => {
    const seen = new Map<string, number>(), wrong: string[] = []; // all of them at once, so that one run says everything
    for (let seed = 1; seed <= 80; seed++) {
      const street = far(seed);
      for (let x = 2850; x < 3800; x = street.at(x).door) {
        const s = street.at(x), fell = replay(street, s, s.ways[0]!); if (fell) wrong.push(`seed ${seed}, ${s.from} m: ${fell}`);
        for (const t of s.things) seen.set(t.id, (seen.get(t.id) ?? 0) + 1);
        for (let f: Foothold | undefined = s.ways[0], ride = 0; f?.before; f = f.before) {
          if (f.lid !== undefined) ride ||= f.land;
          if (!f.own) for (const off of [-OFF, OFF]) { const late = replay(street, s, f, off, ride || undefined); if (late) wrong.push(`seed ${seed}, ${s.from} m, release at ${f.hop.t.toFixed(2)} s: ${late}`); }
          if (!f.own) ride = 0;
        }
      }
    }
    expect(wrong).toEqual([]);
    for (const id of G) expect(seen.get(id) ?? 0, id).toBeGreaterThan(5);
  }, 900_000);
  it('a perfect player who begins at 2900 m is not stopped before 4000 m, and needs no gag: 24 walks', () => {
    for (let seed = 1; seed <= 24; seed++) {
      const g = createGame({ seed, later: true, rows: true, dist: 2900, save: { ...createProgress(), met: [...MEETS] } }), bot = createBot(g, PERFECT, seed); g.run.touched = true;
      while (!g.run.fallen && g.run.body.x < 4000) { bot.play(); g.step(); g.drainEvents(); }
      expect(g.run.fallen?.by, `seed ${seed} at ${g.run.body.x.toFixed(0)} m`).toBeUndefined(); expect(g.run.gags, `seed ${seed}`).toEqual([]);
    }
  }, 900_000);
});

describe('band H, from 3500 to 4300 m', () => {
  /** A third of them for a save to whom all of band H is new, a third for one that knows it and gets it often, a third like any other. The street begins just before it. */
  const far = (seed: number): Street => { const rest = FRESH_IDS.filter(id => !BAND_H_IDS.includes(id)); return createStreet(seed, { later: true, rows: true, begins: 3400, known: seed % 3 ? FRESH_IDS : rest, kinder: seed % 3 ? [] : [...BAND_H_IDS], stood: seed % 3 === 1 ? [...rest, ...rest, ...rest, ...rest, ...rest] : [] }); };
  it('sixty streets: the way that was found is walked on the real game, and every release may be 0.04 s early or late', () => {
    const seen = new Map<string, number>(), wrong: string[] = [];
    for (let seed = 1; seed <= 60; seed++) {
      const street = far(seed);
      for (let x = 3400; x < 4300; x = street.at(x).door) {
        const s = street.at(x), fell = replay(street, s, s.ways[0]!); if (fell) wrong.push(`seed ${seed}, ${s.from} m: ${fell}`);
        for (const t of s.things) seen.set(t.id, (seen.get(t.id) ?? 0) + 1);
        for (let f: Foothold | undefined = s.ways[0], ride = 0; f?.before; f = f.before) {
          if (f.lid !== undefined) ride ||= f.land;
          if (!f.own) for (const off of [-OFF, OFF]) { const late = replay(street, s, f, off, ride || undefined); if (late) wrong.push(`seed ${seed}, ${s.from} m, release at ${f.hop.t.toFixed(2)} s: ${late}`); }
          if (!f.own) ride = 0;
        }
      }
    }
    expect(wrong).toEqual([]);
    for (const id of BAND_H_IDS) expect(seen.get(id) ?? 0, id).toBeGreaterThan(3);
  }, 900_000);
  it('a perfect player who begins at 3400 m is not stopped before 4400 m, and needs no gag: 30 walks', () => {
    for (let seed = 1; seed <= 30; seed++) {
      const g = createGame({ seed, later: true, rows: true, dist: 3400, begins: 3400, save: { ...createProgress(), met: seed % 3 ? [...MEETS] : MEETS.filter(id => !BAND_H_IDS.includes(id)) } }), bot = createBot(g, PERFECT, seed); g.run.touched = true;
      while (!g.run.fallen && g.run.body.x < 4400) { bot.play(); g.step(); g.drainEvents(); }
      expect(g.run.fallen?.by, `seed ${seed} at ${g.run.body.x.toFixed(0)} m`).toBeUndefined(); expect(g.run.gags, `seed ${seed}`).toEqual([]);
    }
  }, 900_000);
});

it('a perfect player is never stopped by the street: 60 streets, four minutes in each', () => {
  for (let seed = 1; seed <= 60; seed++) {
    const g = createGame({ seed, later: true, rows: true, save: metAll() }), bot = createBot(g, PERFECT, seed); g.run.touched = true;
    while (!g.run.fallen && g.run.t < 240) { bot.play(); g.step(); g.drainEvents(); }
    expect(g.run.fallen?.by, `seed ${seed} at ${g.run.body.x.toFixed(0)} m`).toBeUndefined(); expect(g.run.gags, `seed ${seed}`).toEqual([]);
  }
});
it('nor by the street of the first evenings', () => {
  for (let seed = 1; seed <= 20; seed++) { const g = play(seed, PERFECT, 1500); expect(g.run.fallen?.by, `seed ${seed} at ${g.run.body.x.toFixed(0)} m`).toBeUndefined(); }
});
it('a clumsy player who knows the way: a quarter falls before 200 m or so, the middle one gets 120 to 450, a quarter get far', () => {
  const far = Array.from({ length: 200 }, (_, i) => {
    const g = createGame({ seed: i + 1, later: true, rows: true, save: metAll() }), bot = createBot(g, CLUMSY, i * 7 + 7); g.run.touched = true;
    while (!g.run.fallen && g.run.body.x < 1500) { bot.play(); g.step(); g.drainEvents(); }
    return g.run.body.x;
  }).sort((a, b) => a - b);
  expect(far[50]).toBeGreaterThan(60); expect(far[100]).toBeGreaterThan(120); expect(far[100]).toBeLessThan(450); expect(far[150]).toBeGreaterThan(300);
});

describe('lids', () => {
  const holdFor = (height: number): number => HIC.tap + (HIC.full - HIC.tap) * (height - HIC.low) / (HIC.high - HIC.low);
  /** From letting go until he is down on something so high. */
  const untilDown = (height: number, top: number): number => airTime(height) / 2 + airTime(height - top) / 2;

  it.each([0, 0.05, 0.1, 0.15])('whoever aims at every second bin and cone, %f s off, mostly gets there, and is never left without a way on', off => {
    let aimed = 0, landed = 0, fell = 0;
    for (let seed = 1; seed <= 40; seed++) {
      const g = createGame({ seed: seed * 13, later: true, rows: true, save: metAll() }), bot = createBot(g, PERFECT, seed), { run } = g, wants = new Map<number, boolean>(); run.touched = true;
      let letGo = 0, target = 0, last = -9;
      while (!run.fallen && run.t < 150) {
        const b = run.body, next = run.live.filter(q => q.x > b.x && !q.harmless && !q.away).sort((p, q) => p.x - q.x)[0];
        if (letGo) { if (run.t >= letGo) { g.release(); letGo = 0; } }
        else {
          let wait = false;
          if (next && (next.id === 'bin' || next.id === 'cone') && !next.word && !next.row && next.phrase !== 'family' && // the wave: whoever steps on the first has to ride it
              !b.flying && !b.holding && !run.visit) {
            if (!wants.has(next.key)) wants.set(next.key, wants.size % 2 === 0);
            const height = next.id === 'bin' ? 1.3 : 1, hold = holdFor(height), e = off * (aimed % 2 ? 1 : -1), at = (next.x + next.w / 2 - b.x) / run.street.speed(b.x) - untilDown(height, next.hi) + e;
            wait = !!wants.get(next.key) && at > hold && (b.afters ? HIC.afterEvery : ownEvery(b.x)) - b.clock > at - hold && b.water === 0;
            if (wait && at - hold < 2 * STEP) { aimed++; target = next.key; wants.set(next.key, false); letGo = run.t + at; g.press(); }
          }
          if (!wait && !letGo) bot.play();
        }
        g.step();
        for (const e of g.drainEvents()) if (e.type === 'bounce') { last = run.t; if (run.live.some(q => q.key === target && q.squash)) { landed++; target = 0; } }
      }
      if (run.t - last < 2.5 && run.fallen) fell++;
    }
    expect(aimed).toBeGreaterThan(100); expect(landed / aimed).toBeGreaterThan(off > 0.12 ? 0.45 : 0.75); // 0.15 s early he gets there, 0.15 s late he does not, and it is half of each
    expect(fell).toBe(0); // there was one in about 490: thrown off a bin, his own hic sent up a cone just where he came down. What a lid throws out of him is no longer catching
  });

  it.each([60, 300, 480])('a row of three and of five is ridden to the end from 0.18 s early to 0.1 s late (%i m)', dist => {
    for (const n of [3, 5]) for (let off = -0.18; off <= 0.1001; off += 0.02) {
      const g = emptyStreet(dist), b = g.run.body, hold = holdFor(1.3), lead = 1.3, v = g.run.street.speed; let x = b.x;
      const walk = (seconds: number): void => { for (let t = 0; t < seconds; t += STEP) x += v(x) * STEP; };
      walk(lead + untilDown(1.3, 1)); x -= SIZE.bin.w / 2;
      for (let i = 0; i < n; i++) { put(g, 'bin', x); walk(airTime(LID.plain)); }
      pass(g, lead - hold + off); g.press(); pass(g, hold); g.release();
      const rides = pass(g, 4).flatMap(e => (e.type === 'bounce' ? [e.n] : []));
      expect(rides, `${n} bins, ${off.toFixed(2)} s`).toEqual(Array.from({ length: n }, (_, i) => i + 1)); expect(g.run.fallen).toBeUndefined();
    }
  });

  it('300 flights: where the o was at the release is where he comes down, on the pavement or on a lid', () => {
    let flights = 0, lids = 0;
    for (let seed = 1; flights < 300; seed++) {
      const g: Game = createGame({ seed, later: true, rows: true, save: metAll() }), bot = createBot(g, { ...CLUMSY, showy: 0.8 }, seed); g.run.touched = true;
      let o: { x: number; y?: number } | undefined, was = o;
      while (!g.run.fallen && g.run.t < 120) {
        const b = g.run.body, held = b.holding && !b.flying && !g.run.visit; was = held ? g.view().marks.find(m => m.kind === 'o') : undefined;
        bot.play();
        if (held && !b.holding && b.flying) o = was;
        const chain = g.run.chain; g.step(); const down = g.drainEvents().some(e => e.type === 'land');
        if (!o || g.run.fallen) continue;
        if (g.run.stumble || g.run.safe || g.run.nearly) { o = undefined; continue; } // a sandwich changes plans
        if (g.run.chain > chain) { expect(o.y, `seed ${seed} at ${b.x.toFixed(1)} m`).toBeDefined(); expect(Math.abs(b.x - o.x)).toBeLessThan(0.05); flights++; lids++; o = undefined; }
        else if (down) { expect(o.y, `seed ${seed} at ${b.x.toFixed(1)} m`).toBeUndefined(); expect(Math.abs(b.x - o.x), `seed ${seed} at ${b.x.toFixed(1)} m`).toBeLessThan(0.05); flights++; o = undefined; }
      }
    }
    expect(lids).toBeGreaterThan(20);
  });
});
