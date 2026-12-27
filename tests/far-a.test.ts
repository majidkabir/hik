// Version 1.5, band A (780 to 980 m): the rules of each of the further things. Who meets what and where, the proof of every street and the save are in further.test.ts, for all of them at once.
import { describe, expect, it } from 'vitest';
import type { GameEvent } from '../src/contract';
import { createProgress } from '../src/core/run';
import { ownEvery } from '../src/core/physics';
import { translate } from '../src/content/strings';
import { keep, load } from '../src/app/saves';
import { BODY, CEMENT, CYCLIST, HOSE, NEWS, YAWN, FOOTBALL, FRESH, FRESH_IDS, HARMLESS, MATTRESS, NEW, PAIR_GAP, PUDDLE, WORDED } from '../src/core/tuning';
import { createStreet, type Street } from '../src/core/street';
import type { Stretch } from '../src/core/stretch';
import { Pace } from '../src/core/pace';
import { meet, type Foothold } from '../src/core/way';
import { createBot, PERFECT } from '../src/core/bot';
import { emptyStreet, hics, hold, pass, put, until } from './play';

/** A street with nothing on it and nothing drunk about it, somewhere in band A. */
const street = (dist: number, save = createProgress()) => { const g = emptyStreet(dist, { save }); for (const x of [dist, dist + 120]) g.run.street.at(x).zones.length = 0; g.run.touched = true; return g; };
/** Streets for a save that knows it all, made once: they are slow to make. */
const made = new Map<number, Street>(), FAR = 1500;
const known = (seed: number): Street => { if (!made.has(seed)) made.set(seed, createStreet(seed, { later: true, rows: true, known: FRESH_IDS })); return made.get(seed)!; };
const stretches = function* (street: Street, to = FAR): Generator<Stretch> { for (let x = 0; x < to; x = street.at(x).door) yield street.at(x); };
const things = (events: GameEvent[], id: string): string[] => events.flatMap(e => (e.type === 'thing' && e.id === id ? [e.what] : []));
const texts = (g: ReturnType<typeof emptyStreet>): string[] => g.view().texts.map(t => t.key);

describe('band A: words', () => {
  it.each(WORDED)('%s has three excuses, a note and a name in every language', id => {
    for (const lang of ['en', 'da', 'fa'] as const) for (const key of [`fall.${id}.1`, `fall.${id}.2`, `fall.${id}.3`, `note.${id}`, `name.${id}`]) { const text = translate(lang, key); expect(text, key).not.toBe(key); expect(text.length, key).toBeGreaterThan(1) /* fog is two letters in Persian */; }
    expect(FRESH[id], id).toBeDefined(); expect(FRESH[id]!.from).toBeGreaterThanOrEqual(780);
  });
});

describe('the mattress', () => {
  /** A mattress whose front is `ahead` metres in front of his toes. */
  const scene = (ahead: number, dist = 800) => { const save = createProgress(), g = street(dist, save), b = g.run.body, q = put(g, 'mattress', b.x + BODY.half + ahead); b.clock = -9; g.run.touched = true; return { g, b, q, save }; };
  it('is soft to come down on: he lies half a second where he landed, and his next own hiccup is skipped', () => {
    const { g, b, q, save } = scene(1.2), events = [...hold(g, 0.1), ...until(g, () => !!b.lying, 2)];
    expect(things(events, 'mattress')).toEqual(['soft']); expect(b.lying).toMatchObject({ soft: true }); expect(q.harmless).toBe(true); expect(save.met).toContain('mattress');
    const x = b.lying!.to; expect(x).toBeGreaterThan(q.x + MATTRESS.edge - 1e-9); expect(x).toBeLessThan(q.x + q.w - MATTRESS.head + 1e-9);
    pass(g, 0.2); expect(b.x).toBeCloseTo(x, 5); expect(b.y).toBeCloseTo(q.hi - MATTRESS.sinks, 5); expect(g.view().hik.lies).toMatchObject({ soft: true }); expect(g.view().hik.due).toBeUndefined();
    expect(g.view().obstacles[0]).toMatchObject({ id: 'mattress', at: x - q.x }); expect(g.view().obstacles[0]!.guest).toBeGreaterThan(0.3);
    const t0 = g.run.t, up = until(g, () => !b.lying, 1); expect(g.run.t - t0).toBeCloseTo(MATTRESS.lies - 0.2, 1); expect(things(up, 'mattress')).toEqual(['up']); expect(b.y).toBe(0); expect(b.flying).toBe(false);
    expect(texts(g)).toContain('note.mattress');
    const every = ownEvery(b.x), quiet = pass(g, 2 * every - 0.1); expect(hics(quiet)).toEqual([]); expect(g.run.fallen).toBeUndefined(); // one wait is skipped
    expect(hics(pass(g, 0.2))).toMatchObject([{ how: 'own' }]);
  });
  it('is lain on by whoever walks into it, too: on his face, nothing is skipped, and it never ends a walk', () => {
    const { g, b, q } = scene(1), events = until(g, () => !!b.lying, 2);
    expect(things(events, 'mattress')).toEqual(['flop']); expect(b.lying).toMatchObject({ soft: false }); expect(b.lying!.to).toBeCloseTo(q.x + MATTRESS.in, 5);
    until(g, () => !b.lying, 1); expect(g.run.fallen).toBeUndefined(); expect(b.clock).toBeLessThan(0.05); expect(b.clock).toBeGreaterThanOrEqual(0);
    until(g, () => b.x > q.x + q.w + 1, 3); expect(g.run.fallen).toBeUndefined(); expect(g.run.chain).toBe(0); // and he walks on, through what is left of it
  });
  it('never ends a walk, from wherever he hops at it; and a hiccup that he lets go lying down comes out when he is up', () => {
    for (const ahead of [0.3, 0.8, 1.6, 2.2, 2.6, 3.4]) { const { g, b, q } = scene(ahead); hold(g, 0.1); until(g, () => b.x > q.x + q.w + 1, 6); expect(g.run.fallen, `${ahead}`).toBeUndefined(); }
    const { g, b } = scene(1.2); hold(g, 0.1); until(g, () => !!b.lying, 2); pass(g, 0.1);
    const lying = hold(g, 0.2); expect(hics(lying)).toEqual([]); expect(b.waiting).toBeGreaterThan(0);
    const up = until(g, () => !b.lying, 1); expect(hics(up)).toMatchObject([{ how: 'let' }]); expect(b.flying).toBe(true);
  });
  it('is hopped clean by a hic that is long enough, and then nothing happens at all', () => {
    const { g, b, q } = scene(3.6), events = [...hold(g, 0.75), ...until(g, () => b.x > q.x + q.w + 1, 3)];
    expect(things(events, 'mattress')).toEqual([]); expect(q.harmless).toBe(false); expect(g.run.fallen).toBeUndefined(); expect(texts(g)).not.toContain('note.mattress');
  });
  it('takes the blame if he falls over something else a moment later', () => {
    expect(HARMLESS).toContain('mattress');
    const { g, b, q } = scene(1.2); hold(g, 0.1); until(g, () => !!b.lying, 2); put(g, 'bin', q.x + q.w + 1.5);
    until(g, () => !!g.run.fallen, 3); expect(g.run.fallen!.by).toBe('bin'); expect(g.run.t - g.run.blame!.t).toBeLessThan(NEW.blames);
    expect(texts(g).filter(k => k.startsWith('fall.'))).toEqual([expect.stringMatching(/^fall\.mattress\.[123]$/)]);
  });
});

describe('the football', () => {
  /** The wall with the child on it, 8 m in front of his toes. */
  const scene = (dist = 820) => { const save = createProgress(), g = street(dist, save), b = g.run.body, q = put(g, 'football', b.x + BODY.half + 8); b.clock = -9; return { g, b, q, save }; };
  it('is kicked at him when his toes are 5 m from the wall, after the leg has gone back for 0.45 s', () => {
    const { g, b, q, save } = scene(), first = until(g, () => q.caught !== undefined, 3);
    expect(things(first, 'football')).toEqual(['windup']); expect(q.x - b.x - BODY.half).toBeCloseTo(FOOTBALL.from, 1); expect(q.ball).toBeUndefined(); expect(save.met).not.toContain('football');
    pass(g, 0.2); expect(g.view().obstacles[0]!.act).toBeCloseTo(0.2 / FOOTBALL.tell, 1); expect(g.view().obstacles[0]!.ball).toBeUndefined();
    const t0 = g.run.t, then = until(g, () => !!q.ball, 1); expect(things(then, 'football')).toEqual(['kick']); expect(g.run.t - t0).toBeCloseTo(FOOTBALL.tell - 0.2, 1); expect(save.met).toContain('football');
    expect(g.view().obstacles[0]!.ball!.x).toBeCloseTo(FOOTBALL.foot, 1); expect(g.view().obstacles[0]!.ball!.y).toBeCloseTo(FOOTBALL.y, 1); expect(g.view().obstacles[0]!.act).toBeLessThan(0);
    pass(g, 0.2); expect(q.ball!.x).toBeCloseTo(q.x + FOOTBALL.foot - 0.2 * FOOTBALL.speed, 1); expect(q.ball!.y).toBeGreaterThan(1.2); // on its way, at the height of a head in a hop
  });
  it('flies back into the garden when he jumps into it, and the child cheers', () => {
    const { g, b, q } = scene(); until(g, () => !!q.ball, 4); pass(g, 0.05);
    const events = [...hold(g, 0.1), ...until(g, () => !!q.mood, 1)];
    expect(things(events, 'football')).toEqual(['header']); expect(q.mood).toBe('cheer'); expect(b.flying).toBe(true); expect(g.run.t - g.run.blame!.t).toBeLessThan(0.02);
    const x = q.ball!.x; pass(g, 0.3); expect(q.ball!.x).toBeGreaterThan(x + 0.4); expect(q.ball!.y).toBeGreaterThan(1.5); expect(g.view().obstacles[0]).toMatchObject({ mood: 'cheer', ball: { back: true } });
    expect(texts(g)).toContain('note.football'); expect(g.run.told.did.header).toBe(1);
    until(g, () => !q.ball, 3); pass(g, 0.5); expect(g.run.fallen).toBeUndefined(); expect(g.view().obstacles[0]?.mood).toBeUndefined();
  });
  it('goes over his hat if he stays on his feet, or under him if he is too high: missing costs nothing', () => {
    const low = scene(), events = [...until(low.g, () => !!low.q.mood, 4), ...until(low.g, () => low.b.x > low.q.x + low.q.w + 2, 4)];
    expect(things(events, 'football')).toEqual(['windup', 'kick', 'miss']); expect(low.q.mood).toBe('aw'); expect(low.g.run.fallen).toBeUndefined(); expect(low.g.run.blame).toBeUndefined(); expect(texts(low.g)).not.toContain('note.football'); expect(low.g.run.nears).toEqual([]);
    const high = scene(); until(high.g, () => high.q.caught !== undefined, 4); hold(high.g, 0.5); until(high.g, () => !!high.q.mood, 1); expect(high.b.y).toBeGreaterThan(1.5); expect(high.q.mood).toBe('aw'); // he let go just as it was kicked, and is over it
    until(high.g, () => high.b.x > high.q.x + high.q.w + 2, 4); expect(high.g.run.fallen).toBeUndefined();
  });
  it('is in nobody\'s way: a perfect player walks past it without a touch', () => {
    const { g, b, q } = scene(), bot = createBot(g, PERFECT, 3); let touched = 0;
    until(g, () => { bot.play(); if (b.holding) touched++; return b.x > q.x + q.w + 2; }, 6); expect(touched).toBe(0); expect(g.run.fallen).toBeUndefined();
  });
});

describe('the puddle', () => {
  const scene = (ahead: number, dist = 840) => { const save = createProgress(), g = street(dist, save), b = g.run.body, q = put(g, 'puddle', b.x + BODY.half + ahead); b.clock = -9; return { g, b, q, save }; };
  it('is nothing to walk through', () => {
    const { g, b, q } = scene(2), events = until(g, () => b.x > q.x + q.w + 1, 3);
    expect(things(events, 'puddle')).toEqual([]); expect(b.slide).toBeUndefined(); expect(g.run.fallen).toBeUndefined(); expect(g.view().obstacles[0]!.squash).toBeUndefined(); expect(g.run.nears).toEqual([]);
  });
  it('slides him 1.5 m further if he comes down in it, in a third of a second, and that is all', () => {
    const { g, b, q, save } = scene(1.3), v = g.run.street.speed(840), events = [...hold(g, 0.1), ...until(g, () => b.slide !== undefined, 2)];
    expect(things(events, 'puddle')).toEqual(['slide']); expect(b.flying).toBe(false); expect(b.x).toBeGreaterThan(q.x); expect(b.x).toBeLessThan(q.x + q.w); expect(save.met).toContain('puddle');
    const x = b.x; pass(g, PUDDLE.time + 0.05); expect(b.slide).toBeUndefined(); expect(b.x - x).toBeCloseTo(PUDDLE.slide + (PUDDLE.time + 0.05) * v, 1);
    expect(g.view().obstacles[0]).toMatchObject({ id: 'puddle', act: 1 }); expect(g.view().obstacles[0]!.at).toBeCloseTo(x - q.x, 1); expect(g.view().obstacles[0]!.squash).toBeGreaterThan(0); expect(g.view().obstacles[0]!.slid).toBeGreaterThan(0.2);
    expect(texts(g)).toContain('note.puddle'); expect(g.run.told.did.slide).toBe(1); expect(g.run.fallen).toBeUndefined();
  });
  it('lets a hiccup end the slide: what is left of it is gone when his feet leave the pavement', () => {
    const { g, b } = scene(1.3); hold(g, 0.1); until(g, () => b.slide !== undefined, 2); pass(g, 0.1); expect(b.slide).toBeGreaterThan(0.8);
    g.press(); pass(g, 0.05); g.release(); pass(g, 0.02); expect(b.flying).toBe(true); expect(b.slide).toBeUndefined();
  });
  it('is never come down in by the way that the generator proves, and lies behind a bin once he knows it', () => {
    let puddles = 0, pairs = 0;
    for (let seed = 1; seed <= 10; seed++) { const st = known(seed); for (const s of stretches(st)) {
      const wet = s.things.filter(t => t.id === 'puddle'); if (!wet.length) continue; puddles += wet.length;
      const pace = new Pace(s.start, st.speed), at = wet.map(t => meet(pace, t));
      for (let f: Foothold | undefined = s.ways[0]; f?.before; f = f.before) for (const m of at) expect(f.land > m.from && f.land < m.to, `seed ${seed}, ${s.from} m, lands at ${f.land.toFixed(2)} s`).toBe(false);
      s.things.forEach((t, i) => { const bin = s.things[i - 1]; if (t.id !== 'puddle' || bin?.id !== 'bin' || (t.x - bin.x - bin.w) / st.speed(bin.x) > PAIR_GAP['bin+puddle']! + 0.02) return; pairs++; });
    } }
    expect(puddles).toBeGreaterThan(4); expect(pairs).toBeGreaterThan(0); // fewer, the more there is further out to choose from
  });
});

describe('the cyclist from behind', () => {
  /** Her mark is `ahead` metres in front of his toes. `clock`: how long ago his last landing was. */
  const scene = (ahead = 2, clock = -9, dist = 870) => { const save = createProgress(), g = street(dist, save), b = g.run.body, q = put(g, 'cyclist', b.x + BODY.half + ahead); b.clock = clock; return { g, b, q, save }; };
  const PASS = (1.75 + 2 * BODY.half) / CYCLIST.faster;
  it('is not there until his toes are at her mark; then she rings, behind him, and is at his heels 1.6 s later', () => {
    const { g, b, q, save } = scene(); pass(g, 0.2); expect(g.view().obstacles).toEqual([]); expect(g.view().marks).toEqual([]);
    const rung = until(g, () => q.caught !== undefined, 2); expect(things(rung, 'cyclist')).toEqual(['bell']);
    pass(g, 0.02); expect(save.met).toContain('cyclist'); expect(q.x + q.w).toBeCloseTo(b.x - BODY.half - CYCLIST.faster * (CYCLIST.before - 0.02), 1); expect(g.view().obstacles[0]).toMatchObject({ id: 'cyclist' }); expect(g.view().obstacles[0]!.act).toBeGreaterThan(0.9);
    expect(g.view().obstacles[0]!.x + q.w).toBeLessThan(g.view().camX); // out of the picture: the bell is what he has
    pass(g, CYCLIST.before - 0.02); expect(q.x + q.w).toBeCloseTo(b.x - BODY.half, 1);
  });
  it('passes close, and nothing happens to whoever does nothing; she waves, and the house has a word about her', () => {
    const { g, b, q } = scene(), events = until(g, () => q.sat !== undefined, 4);
    expect(things(events, 'cyclist')).toEqual(['bell', 'passed']); expect(q.caught).toBeCloseTo(CYCLIST.before + PASS, 1); expect(g.run.fallen).toBeUndefined(); expect(q.x).toBeGreaterThan(b.x + BODY.half);
    pass(g, 0.3); expect(texts(g)).toContain('note.cyclist'); expect(g.view().obstacles[0]!.sat).toBeGreaterThan(0.2);
    until(g, () => g.run.live.length === 0, 6); expect(g.run.fallen).toBeUndefined(); // and she is gone, out at the right
  });
  it('is met by whoever is in the air while she is beside him: that is the end of the walk, and she rides on', () => {
    const { g, b, q } = scene(); until(g, () => q.caught !== undefined, 2); pass(g, CYCLIST.before - 0.25); hold(g, 0.1);
    until(g, () => !!g.run.fallen, 1); expect(g.run.fallen).toMatchObject({ by: 'cyclist', kind: 'trip' }); expect(b.y).toBeGreaterThan(CYCLIST.low);
    expect(texts(g).filter(k => k.startsWith('fall.'))).toEqual([expect.stringMatching(/^fall\.cyclist\.[123]$/)]); expect(g.view().obstacles[0]!.squash).toBeGreaterThan(0.5);
    const x = q.x; pass(g, 0.5); expect(q.x).toBeGreaterThan(x + 2); expect(things(g.drainEvents(), 'cyclist')).toEqual([]); // no wave for him
  });
  it('lets a hop that is over in time, and one that begins when she is past, go by', () => {
    const early = scene(); until(early.g, () => early.q.caught !== undefined, 2); hold(early.g, 0.5); until(early.g, () => early.q.sat !== undefined, 3); expect(early.g.run.fallen).toBeUndefined(); // half a second of holding after the bell, 0.75 s in the air, and down again before she comes
    const late = scene(); until(late.g, () => late.q.sat !== undefined, 4); hold(late.g, 0.1); pass(late.g, 0.6); expect(late.g.run.fallen).toBeUndefined();
  });
  it('his own hiccup has to be held in if it is due just then: a perfect player does, whenever it is due, and never touches sooner than 0.45 s after the bell', () => {
    let held = 0;
    for (let k = 0; k < 12; k++) {
      const { g, b, q } = scene(3, 2.05 - k * 0.19), bot = createBot(g, PERFECT, 3); let first = Infinity;
      until(g, () => { bot.play(); if (b.holding && q.caught !== undefined && q.sat === undefined) first = Math.min(first, q.caught - b.hold); return !!g.run.fallen || q.sat !== undefined; }, 6);
      expect(g.run.fallen, `own hic ${k}`).toBeUndefined(); if (first < Infinity) { held++; expect(first, `own hic ${k}`).toBeGreaterThan(CYCLIST.notice - 0.03); }
    }
    expect(held).toBeGreaterThan(2);
  });
});

describe('the yawning neighbour', () => {
  /** He stands `ahead` metres in front of his toes. `clock`: how long ago his last landing was. */
  const scene = (ahead = 5, clock = -9, dist = 900) => { const save = createProgress(), g = street(dist, save), b = g.run.body, q = put(g, 'yawn', b.x + BODY.half + ahead); b.clock = clock; return { g, b, q, save }; };
  it('breathes in when his toes are 3.5 m away, and half a second later the yawn is catching: 1.5 s without a hiccup of any kind', () => {
    const { g, b, q, save } = scene(), first = until(g, () => q.caught !== undefined, 2); expect(things(first, 'yawn')).toEqual(['breath']); expect(q.x - b.x - BODY.half).toBeCloseTo(YAWN.from, 1); expect(b.yawn).toBeUndefined();
    const t0 = g.run.t, then = until(g, () => b.yawn !== undefined, 1); expect(g.run.t - t0).toBeCloseTo(YAWN.tell, 1); expect(things(then, 'yawn')).toEqual(['caught']); expect(save.met).toContain('yawn'); expect(texts(g)).toContain('note.yawn');
    expect(g.view().hik.yawn).toBeCloseTo(YAWN.lasts, 1); expect(g.view().obstacles[0]!.off).toBe(1); expect(g.view().obstacles[0]!.at).toBeCloseTo(q.x - b.x, 3); expect(g.view().obstacles[0]!.act).toBeCloseTo(YAWN.tell / YAWN.whole, 1);
    b.clock = 5; const during = pass(g, YAWN.lasts - 0.05); expect(hics(during)).toEqual([]); expect(b.yawn).toBeGreaterThan(0); expect(g.view().hik.due).toBeUndefined(); // his own was long due
    expect(things(pass(g, 0.1), 'yawn')).toEqual(['over']); expect(b.yawn).toBeUndefined(); expect(b.clock).toBeLessThan(0.1); // and now it is a whole wait away
    expect(hics(pass(g, ownEvery(b.x) - 0.2))).toEqual([]); expect(hics(pass(g, 0.3))).toMatchObject([{ how: 'own' }]); expect(g.run.fallen).toBeUndefined();
  });
  it('makes a finger bend his knees and nothing more: what he lets go is a yawn, and what he holds is loaded only when it is over', () => {
    const { g, b } = scene(); until(g, () => b.yawn !== undefined, 3);
    const none = hold(g, 0.4); expect(hics([...none, ...pass(g, 0.1)])).toEqual([]); expect(b.flying).toBe(false);
    g.press(); pass(g, 0.2); expect(b.holding).toBe(true); expect(b.hold).toBe(0); expect(b.duck).toBe(1);
    until(g, () => b.yawn === undefined, 2); pass(g, 0.3); expect(b.hold).toBeCloseTo(0.3, 1); g.release(); expect(hics(g.drainEvents())).toMatchObject([{ how: 'let' }]);
  });
  it('swallows one that was waiting for his feet, and leaves a hop that had begun alone', () => {
    const { g, b, q } = scene(); until(g, () => q.caught !== undefined, 2); pass(g, YAWN.tell - 0.3); hold(g, 0.25); // up 0.05 s before it catches
    expect(b.flying).toBe(true); g.press(); pass(g, 0.2); g.release(); expect(b.yawn).toBeGreaterThan(0); expect(b.waiting).toBe(0);
    const down = until(g, () => !b.flying, 1); expect(hics(down)).toEqual([]); expect(g.run.fallen).toBeUndefined();
  });
  it('is walked through by a perfect player whenever his own hic is due, and what stands behind it is passed', () => {
    for (let k = 0; k < 10; k++) {
      const { g, b, q } = scene(6, 2.0 - k * 0.22), bot = createBot(g, PERFECT, 3), bin = put(g, 'bin', q.x + 9.5);
      until(g, () => { bot.play(); return !!g.run.fallen || b.x > bin.x + 2; }, 8); expect(g.run.fallen, `own hic ${k}`).toBeUndefined();
    }
  });
});

describe('the garden hose', () => {
  const scene = (ahead = 5, dist = 920) => { const save = createProgress(), g = street(dist, save), b = g.run.body, q = put(g, 'hose', b.x + BODY.half + ahead); b.clock = -9; return { g, b, q, save }; };
  it('lies flat, twitches when his toes are 3 m from the tap, and is pulled tight 0.55 s later for 0.4 s', () => {
    const { g, b, q } = scene(), first = until(g, () => q.caught !== undefined, 2); expect(things(first, 'hose')).toEqual(['twitch']); expect(q.x - b.x - BODY.half).toBeCloseTo(HOSE.from, 1); expect(q.act).toBe(0);
    pass(g, 0.3); expect(g.view().obstacles[0]).toMatchObject({ id: 'hose', act: 0 }); expect(g.view().obstacles[0]!.off).toBeCloseTo(0.3 / HOSE.tell, 1);
    const t0 = g.run.t, then = until(g, () => q.act >= 1, 1); expect(things(then, 'hose')).toEqual(['tight']); expect(g.run.t - t0).toBeCloseTo(HOSE.tell - 0.3, 1); expect(b.x + BODY.half).toBeLessThan(q.x); // a moment before he is there
  });
  it('is fallen over by whoever has a foot under it while it is tight', () => {
    const { g, q } = scene(); until(g, () => !!g.run.fallen, 3);
    expect(g.run.fallen).toMatchObject({ by: 'hose', kind: 'trip' }); expect(q.act).toBe(1); expect(texts(g).filter(k => k.startsWith('fall.'))).toEqual([expect.stringMatching(/^fall\.hose\.[123]$/)]);
  });
  it('is nothing while it lies flat: before it twitches, and after she has let go', () => {
    const flat = scene(); flat.q.caught = 9; const events = until(flat.g, () => flat.b.x > flat.q.x + flat.q.w + 1, 3); expect(flat.g.run.fallen).toBeUndefined(); expect(things(events, 'hose')).toEqual([]); expect(flat.g.run.nears).toEqual([]);
  });
  it('is cleared by a small hop when it twitches: a tap as late as 0.1 s before the tap, or a longer one sooner', () => {
    for (const [wait, held] of [[0.45, 0.1], [0.5, 0.1], [0.25, 0.3], [0.3, 0.3]] as const) {
      const { g, b, q } = scene(); until(g, () => q.caught !== undefined, 2); pass(g, wait - 0.02); hold(g, held);
      const events = until(g, () => b.x > q.x + q.w + 1, 3); expect(g.run.fallen, `${wait} ${held}`).toBeUndefined(); expect(things(events, 'hose')).toContain('slack');
    }
  });
  it('is hopped by a perfect player whenever his own hic is due', () => {
    for (let k = 0; k < 10; k++) { const { g, b, q } = scene(6, 2.0 - k * 0.22), bot = createBot(g, PERFECT, 3); until(g, () => { bot.play(); return !!g.run.fallen || b.x > q.x + q.w + 2; }, 8); expect(g.run.fallen, `own hic ${k}`).toBeUndefined(); }
  });
});

describe('the parrot in a window', () => {
  const scene = (ahead = 12, dist = 950) => { const save = createProgress(), g = street(dist, save), b = g.run.body, q = put(g, 'parrot', b.x + BODY.half + ahead); b.clock = -9; return { g, b, q, save }; };
  it('says "Morning!" from round the corner, exactly as the jogger is announced, and nobody comes', () => {
    const { g, b, q, save } = scene(), jog = street(950), she = put(jog, 'jogger', jog.run.body.x + BODY.half + 12); jog.run.body.clock = -9;
    const said = until(g, () => !!q.called, 4); expect(things(said, 'parrot')).toEqual(['morning']); expect(g.view().coming).toMatchObject([{ id: 'parrot' }]); expect(save.met).toContain('parrot');
    until(jog, () => !!she.called, 4); expect(jog.view().coming![0]!.of).toBe(g.view().coming![0]!.of); // as long before it is seen as she is
    pass(g, 0.8); expect(g.view().obstacles[0]).toMatchObject({ id: 'parrot' }); expect(g.view().obstacles[0]!.act).toBeCloseTo(0.5, 1);
    const events = until(g, () => b.x > q.x + q.w + 2, 5); expect(g.run.fallen).toBeUndefined(); expect(g.run.live.filter(o => o.id !== 'parrot')).toEqual([]); expect(things(events, 'parrot')).toEqual([]); expect(texts(g)).toContain('note.parrot');
  });
  it('is in nobody\'s way, also for whoever jumps at it; and it takes the blame for what he does next', () => {
    const { g, b, q } = scene(); until(g, () => !!q.called, 4); pass(g, 0.5); hold(g, 0.5); until(g, () => b.x > q.x + q.w + 2, 5); expect(g.run.fallen).toBeUndefined(); expect(g.run.nears).toEqual([]);
    const next = scene(); until(next.g, () => !!next.q.called, 4); put(next.g, 'bin', next.b.x + 4); until(next.g, () => !!next.g.run.fallen, 3); expect(texts(next.g).filter(k => k.startsWith('fall.'))).toEqual([expect.stringMatching(/^fall\.parrot\.[123]$/)]);
    const { g: h, b: hb, q: hq } = scene(), bot = createBot(h, PERFECT, 3); let touched = 0; until(h, () => { bot.play(); if (hb.holding) touched++; return hb.x > hq.x + hq.w + 2; }, 6); expect(touched).toBe(0);
  });
});

describe('wet cement', () => {
  const scene = (ahead = 2, save = createProgress(), dist = 970) => { const g = street(dist, save), b = g.run.body, q = put(g, 'cement', b.x + BODY.half + ahead); b.clock = -9; return { g, b, q, save }; };
  const store = (text?: string): Storage => { let v = text ?? null; return { getItem: () => v, setItem: (_: string, t: string) => { v = t; } } as unknown as Storage; };
  it('halves his pace for as long as the middle of his feet is in it, and never ends a walk', () => {
    const { g, b, q, save } = scene(), v = g.run.street.speed(970), into = until(g, () => q.act > 0, 2); expect(things(into, 'cement')).toEqual(['wade']); expect(b.x).toBeCloseTo(q.x, 1); expect(save.met).toContain('cement');
    const t0 = g.run.t, out = until(g, () => b.x >= q.x + q.w, 3); expect(g.run.t - t0).toBeCloseTo(q.w / (v * CEMENT.slow), 1); expect(g.view().hik.speed).toBeCloseTo(v, 1);
    expect(things([...out, ...pass(g, 0.05)], 'cement')).toEqual(['out']); expect(texts(g)).toContain('note.cement'); expect(g.run.fallen).toBeUndefined(); expect(g.run.told.did.wade).toBe(1);
    const x = b.x; pass(g, 0.5); expect(b.x - x).toBeCloseTo(0.5 * v, 1); // and at his own pace again
  });
  it('keeps his footprints: one at every stride, in the picture, in the save, and in the next piece of it on the next walk', () => {
    const { g, b, q, save } = scene(); until(g, () => b.x >= q.x + q.w, 4);
    expect(q.prints!.length).toBeGreaterThanOrEqual(4); expect(q.prints!.length).toBeLessThanOrEqual(CEMENT.most); for (const at of q.prints!) { expect(at).toBeGreaterThanOrEqual(0); expect(at).toBeLessThanOrEqual(q.w); }
    expect(save.memory.cement).toEqual(q.prints); expect(g.view().obstacles[0]!.prints).toEqual(q.prints);
    const s = store(); keep({ progress: save, settings: { sound: true, music: true, vibration: true } }, s); const again = load(s).progress; expect(again.memory.cement).toEqual(q.prints);
    const next = scene(4, again), fresh = next.q; pass(next.g, 0.05); expect(fresh.prints).toEqual(q.prints); expect(next.g.view().obstacles[0]!.prints).toEqual(q.prints); // before he has set a foot in it
    expect(load(store(JSON.stringify({ version: 1, best: 12, street: { cement: [0.4, 'x', -1, 9, 1.2] } }))).progress.memory.cement).toEqual([0.4, 1.2]); expect(load(store(JSON.stringify({ version: 1, best: 12 }))).progress.memory.cement).toBeUndefined();
  });
  it('is hopped clean by whoever is in the air from one end of it to the other: nothing happens, and no print is left', () => {
    const { g, b, q, save } = scene(2.6), events = [...hold(g, 0.4), ...until(g, () => b.x > q.x + q.w + 1, 3)];
    expect(things(events, 'cement')).toEqual([]); expect(q.prints).toEqual([]); expect(save.memory.cement).toBeUndefined();
    for (let k = 0; k < 8; k++) { const far = scene(6), bot = createBot(far.g, PERFECT, 3); far.b.clock = 2.0 - k * 0.25; let wet = false; until(far.g, () => { bot.play(); wet ||= far.q.act > 0; return far.b.x > far.q.x + far.q.w + 1; }, 6); expect(wet, `own hic ${k}`).toBe(false); } // and that is what a perfect player does
  });
});

describe('yesterday\'s newspaper', () => {
  const scene = (ahead = 6, dist = 1010) => { const save = createProgress(), g = street(dist, save), b = g.run.body, q = put(g, 'newspaper', b.x + BODY.half + ahead); b.clock = -9; return { g, b, q, save }; };
  it('comes on the wind and lands on his face where his toes are at its mark: one second in which the street ahead cannot be seen', () => {
    const { g, b, q, save } = scene(); pass(g, 0.3); const far = g.view().obstacles[0]!; expect(far.id).toBe('newspaper'); expect(far.x).toBeGreaterThan(q.x + 2); // still in the air, ahead of where they meet
    const on = until(g, () => !!g.run.paper, 3); expect(things(on, 'newspaper')).toEqual(['face']); expect(b.x + BODY.half).toBeCloseTo(q.x, 1); expect(save.met).toContain('newspaper'); expect(g.view().obstacles).toMatchObject([{ gone: true }]); // it is his now
    pass(g, 0.2); expect(g.view().blind).toBe(1); expect(g.view().hik.paper).toMatchObject({ t: expect.closeTo(0.2, 1) });
    const t0 = g.run.t, off = until(g, () => g.run.paper?.off !== undefined, 2); expect(g.run.t - t0).toBeCloseTo(NEWS.blind - 0.2, 1); expect(things(off, 'newspaper')).toEqual(['off']);
    until(g, () => !g.run.paper, 1); expect(g.view().blind).toBeUndefined(); expect(texts(g)).toContain('note.newspaper'); expect(g.run.fallen).toBeUndefined();
  });
  it('is blown off by a hiccup at once, and goes over whoever has his knees bent', () => {
    const { g } = scene(); until(g, () => !!g.run.paper, 3); pass(g, 0.15); const events = hold(g, 0.1); expect(things(events, 'newspaper')).toEqual(['off']); expect(g.run.paper!.off).toBe(0); pass(g, NEWS.off + 0.02); expect(g.run.paper).toBeUndefined();
    const low = scene(); until(low.g, () => low.q.x - low.b.x < 1.2, 3); low.g.press(); const over = until(low.g, () => low.q.harmless, 1); expect(things(over, 'newspaper')).toEqual(['over']); expect(low.g.run.paper).toBeUndefined(); expect(low.g.view().blind).toBeUndefined();
    const x = low.g.view().obstacles[0]!.x; pass(low.g, 0.3); expect(low.g.view().obstacles[0]!.x).toBeLessThan(x - 0.5); // and on it flies
  });
  it('leaves the street empty for as long as he is blind: on the streets that the generator makes, nothing has to be done in that second', () => {
    let n = 0;
    for (let seed = 1; seed <= 10; seed++) { const st = known(seed); for (const s of stretches(st)) s.things.forEach((t, i) => { const next = s.things[i + 1]; if (t.id !== 'newspaper' || !next) return; n++; expect((next.x - t.x - t.w) / st.speed(t.x), `seed ${seed}, ${Math.round(t.x)} m`).toBeGreaterThan(NEWS.blind + 0.3); }); }
    expect(n).toBeGreaterThan(0); // fewer, the more there is further out to choose from
  });
});
