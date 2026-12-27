// Band C of the further things, from 1760 m (39 to 45): the rule of each. What all of them share (who meets what, and where; the proof of every street; the save) is in tests/further.test.ts, which goes through FRESH.
import { describe, expect, it } from 'vitest';
import type { GameEvent, ObstacleId } from '../src/contract';
import { translate } from '../src/content/strings';
import { keep, load } from '../src/app/saves';
import { createGame } from '../src/core/game';
import { createProgress, MEETS } from '../src/core/run';
import { createBot, PERFECT } from '../src/core/bot';
import { releaseWindow, shortestHold, timeToDecide } from '../src/core/gaps';
import { airTime, hicHeight, walkSpeed } from '../src/core/physics';
import { createStreet, type Street } from '../src/core/street';
import type { Stretch } from '../src/core/stretch';
import type { Thing } from '../src/core/things';
import { bucketAt, geeseUnder } from '../src/core/way';
import { BLOCK_GAPS, BLOWER, BODY, BUCKET, COMING, DUCKLING, FRESH, FRESH_IDS, GEESE, HIC, PHOTO, PHOTOS, PROOF, SCOOTERS, SIZE, STAIRS, STEP } from '../src/core/tuning';
import type { Foothold } from '../src/core/way';
import { emptyStreet, hold, pass, put, replay, until } from './play';

type Game = ReturnType<typeof emptyStreet>;
const excuse = (g: Game): string[] => g.view().texts.map(t => t.key).filter(k => k.startsWith('fall.')), keys = (g: Game): string[] => g.view().texts.map(t => t.key);
const did = (events: GameEvent[], id: string, what: string): boolean => events.some(e => e.type === 'thing' && e.id === id && e.what === what);
const worded = (id: string): void => { for (const lang of ['en', 'da', 'fa'] as const) for (const key of [`name.${id}`, `note.${id}`, `fall.${id}.1`, `fall.${id}.2`, `fall.${id}.3`]) expect(translate(lang, key as Parameters<typeof translate>[1]).length).toBeGreaterThan(3); };

describe('the lost duckling', () => {
  const scene = (ahead = 2, dist = 1790) => { const save = createProgress(), g = emptyStreet(dist, { save }), b = g.run.body, q = put(g, 'duckling', b.x + BODY.half + ahead); b.clock = -99; g.run.touched = true; return { g, q, b, save }; };
  it('stands from 1760 m; he comes to it and it is on his hat, and nothing of it stops him', () => {
    expect(FRESH.duckling).toMatchObject({ from: 1760, first: 'duckling' });
    const { g, b, q, save } = scene(), events = until(g, () => !!g.run.duckling, 2); expect(did(events, 'duckling', 'up')).toBe(true); expect(b.x + BODY.half).toBeCloseTo(q.x, 1); expect(save.met).toContain('duckling');
    pass(g, 0.1); expect(g.view().hik.duckling).toBeGreaterThan(0); expect(g.view().obstacles[0]!.gone).toBe(true); pass(g, DUCKLING.says); expect(keys(g)).toContain('note.duckling'); expect(g.run.fallen).toBeUndefined();
  });
  it('is left where it is by whoever hops over it, and comes along with whoever comes down on it', () => {
    const over = scene(1.2); hold(over.g, 0.12); pass(over.g, 0.9); expect(over.b.x).toBeGreaterThan(over.q.x + 1); expect(over.g.run.duckling).toBeUndefined();
    const on = scene(2.55); hold(on.g, 0.1); pass(on.g, 0.7); expect(on.g.run.duckling).toBeDefined(); expect(on.g.run.fallen).toBeUndefined();
  });
  it('has its mother back 80 m on, beside the way and clear of everything else', () => {
    const { g, b } = scene(); until(g, () => !!g.run.duckling, 2); const from = b.x; const events = until(g, () => !g.run.duckling, 30);
    expect(did(events, 'duckling', 'home')).toBe(true); expect(b.x - from).toBeGreaterThan(DUCKLING.metres - 2); expect(b.x - from).toBeLessThan(DUCKLING.metres + 25); // a door may come first
    pass(g, DUCKLING.home + 0.02); expect(g.view().obstacles.find(o => o.home !== undefined)!.home).toBe(1); expect(g.view().hik.duckling).toBeUndefined();
  });
  it('the ducks step aside for it, lamp posts bend sooner, and the pigeons leave that hat alone', () => {
    const { g, b } = scene(0.5); until(g, () => !!g.run.duckling, 2); const ducks = put(g, 'ducks', b.x + 6), lamp = put(g, 'lamp', b.x + 16), birds = put(g, 'pigeons', b.x + 11);
    until(g, () => b.x > ducks.x + 1, 3); expect(ducks.away).toBe(true); expect(g.run.fallen).toBeUndefined(); expect(until(g, () => birds.off !== undefined, 3)).toContainEqual({ type: 'pigeons', hat: false }); expect(g.run.hat).toBeUndefined();
    until(g, () => lamp.x - b.x - BODY.half < 5, 3); expect(lamp.act).toBeGreaterThan(0); expect(lamp.lo).toBe(0.7); // and hangs no lower than ever
  });
  it('stays on when he sits down, and it was steering; it has words in three languages', () => {
    const { g, b } = scene(0.5); until(g, () => !!g.run.duckling, 2); pass(g, 4); g.run.street.at(b.x).zones.length = 0; put(g, 'crossout', b.x + 3); until(g, () => !!g.run.fallen, 3);
    expect(excuse(g)).toEqual([expect.stringMatching(/^fall\.duckling\.[123]$/)]); expect(g.view().hik.duckling).toBeGreaterThan(4); worded('duckling');
  });
});

describe('the street photographer', () => {
  const scene = (save = createProgress(), ahead = 6) => { const g = emptyStreet(1910, { save }), b = g.run.body, q = put(g, 'photo', b.x + BODY.half + ahead); b.clock = -99; g.run.touched = true; return { g, q, b, save }; };
  const flash = (s: ReturnType<typeof scene>): GameEvent[] => until(s.g, () => s.q.at !== undefined, 4);
  it('stands from 1880 m beside the way: three fingers, two, one, the flash, and he holds the picture up', () => {
    expect(FRESH.photo).toMatchObject({ from: 1880, first: 'photo' });
    const s = scene(), { g, b, q, save } = s, shot = () => g.view().obstacles.find(o => o.id === 'photo')!.shot!; until(g, () => q.caught !== undefined, 2); expect(q.x - b.x - BODY.half).toBeCloseTo(PHOTO.from, 1);
    const seen: number[] = []; for (let i = 0; i < 3; i++) { pass(g, PHOTO.count / 2); seen.push(shot().count); pass(g, PHOTO.count / 2 - 0.01); } expect(seen).toEqual([3, 2, 1]);
    expect(did(flash(s), 'photo', 'flash')).toBe(true); expect(q.x - b.x - BODY.half).toBeLessThan(2.4); expect(q.x - b.x - BODY.half).toBeGreaterThan(1.8); expect(shot().flash).toBeGreaterThan(0); // far enough in front of the camera that the picture is held up before he is past
    pass(g, PHOTO.flash + PHOTO.shows + PHOTO.rises + 0.02); expect(shot()).toMatchObject({ count: 0, got: 1 }); expect(save.photos).toEqual(['walk']); expect(keys(g)).toContain('note.photo'); until(g, () => b.x > q.x + 2, 2); expect(g.run.fallen).toBeUndefined();
  });
  it('takes him in whatever pose he is in, and there are twelve', () => {
    const shoot = (set: (s: ReturnType<typeof scene>) => void): string => { const s = scene(); until(s.g, () => (s.q.caught ?? 0) >= 3 * PHOTO.count - 0.03, 4); set(s); flash(s); return s.save.photos![0]!; };
    const air = (s: ReturnType<typeof scene>, y: number, vy: number): void => { Object.assign(s.b, { flying: true, y0: y, v0: vy, airT: 0, airFor: 2, g: HIC.gravity }); };
    const got = [shoot(() => {}), shoot(s => { s.b.clock = 1.7; }), shoot(s => s.g.press()), shoot(s => { s.g.press(); s.b.hold = 1; }), shoot(s => air(s, 0.3, 6)), shoot(s => air(s, 2.3, 1)), shoot(s => air(s, 1.2, 0)), shoot(s => air(s, 1, -5)), shoot(s => { s.b.sinceLand = 0.05; }), shoot(s => { air(s, 1, 1); s.b.slipped = true; }), shoot(s => { s.g.run.hats = 2; }), shoot(s => { s.g.run.posted = { t: 0 }; })];
    expect(got).toEqual([...PHOTOS]);
  });
  it('the pictures are kept, each once; an old save has none, and loads; what is no picture is thrown out', () => {
    const save = createProgress(); expect(save.photos).toBeUndefined(); for (let i = 0; i < 2; i++) flash(scene(save)); expect(save.photos).toEqual(['walk']);
    const store = (text?: string): Storage => { let v = text ?? null; return { getItem: () => v, setItem: (_: string, t: string) => { v = t; } } as unknown as Storage; }, s = store();
    keep({ progress: { ...save, photos: ['walk', 'high'] }, settings: { sound: true, music: true, vibration: true } }, s); expect(load(s).progress.photos).toEqual(['walk', 'high']);
    expect(load(store(JSON.stringify({ version: 1, best: 212 }))).progress).toMatchObject({ best: 212 }); expect(load(store(JSON.stringify({ version: 1, best: 212 }))).progress.photos).toBeUndefined();
    expect(load(store(JSON.stringify({ version: 1, photos: ['down', 'down', 'nude', 7, 'constructor'] }))).progress.photos).toEqual(['down']);
  });
  it('is what he blames for a moment, and has words in three languages', () => {
    const s = scene(); flash(s); s.g.run.street.at(s.b.x).zones.length = 0; put(s.g, 'crossout', s.b.x + 3); until(s.g, () => !!s.g.run.fallen, 3); expect(excuse(s.g)).toEqual([expect.stringMatching(/^fall\.photo\.[123]$/)]); worded('photo');
  });
});

describe('the geese', () => {
  const v = walkSpeed(1930), closing = v + GEESE.speed;
  /** They are walking already, her tail `ahead` metres in front of his toes. */
  const scene = (ahead = 7, save = createProgress()) => { const g = emptyStreet(1910, { save }), b = g.run.body, q = put(g, 'geese', b.x + BODY.half + ahead); q.running = true; b.clock = -99; g.run.touched = true; g.run.street.at(b.x).zones.length = 0; return { g, q, b, save }; };
  /** He lets go a hold of so many seconds with her tail `at` metres in front of his toes. */
  const over = (held: number, at: number) => { const s = scene(); until(s.g, () => s.q.x - s.b.x - BODY.half <= at + held * closing, 5); const events = hold(s.g, held); until(s.g, () => !!s.g.run.fallen || s.b.x - BODY.half > s.q.x + s.q.w + 0.3, 4); return { ...s, events }; };
  it('walk his way, slower: her neck up, the children low behind', () => {
    expect(FRESH.geese).toMatchObject({ from: 1910, first: 'geese' });
    const { g, q } = scene(), x = q.x; pass(g, 0.5); expect(q.x - x).toBeCloseTo(-0.5 * GEESE.speed, 2); expect(-GEESE.speed).toBeLessThan(v / 4);
    expect(geeseUnder(-1, -0.1)).toBe(0); expect(geeseUnder(-0.4, 0.1)).toBe(GEESE.neck); expect(geeseUnder(-0.4, 0.1, 1)).toBe(SIZE.geese.hi); expect(geeseUnder(0.9, 1.4)).toBe(GEESE.child); expect(geeseUnder(2.2, 2.7)).toBe(0);
  });
  it('honk when he hiccups behind them, and her neck goes flat; further away nobody minds', () => {
    const { g, q } = scene(4.5), events = [...hold(g, 0.1), ...pass(g, GEESE.turns + 0.02)]; expect(did(events, 'geese', 'honk')).toBe(true); expect(q.act).toBe(1); expect(g.view().obstacles[0]).toMatchObject({ id: 'geese', act: 1, wary: expect.any(Number) });
    const far = scene(6.5); expect(did([...hold(far.g, 0.1), ...pass(far.g, 0.05)], 'geese', 'honk')).toBe(false);
  });
  it('one long hiccup goes past the whole family; whoever does not get over them is told off', () => {
    const long = over(0.88, 0.35); expect(long.g.run.fallen).toBeUndefined(); expect(did(long.events, 'geese', 'honk')).toBe(true); expect(long.save.met).toContain('geese');
    const small = over(0.15, 0.4); expect(small.g.run.fallen).toMatchObject({ by: 'geese', kind: 'trip' }); expect(excuse(small.g)).toEqual([expect.stringMatching(/^fall\.geese\.[123]$/)]);
    const into = scene(2); until(into.g, () => !!into.g.run.fallen, 3); expect(into.g.run.fallen).toMatchObject({ by: 'geese' });
  });
  it('leave 0.16 s or more in which to let go, wherever they can stand', () => { for (const x of [1710, 1910, 5000]) expect(releaseWindow('geese', SIZE.geese, HIC.full, walkSpeed(x))).toBeGreaterThan(0.16); for (const x of [1710, 1910, 5000]) expect(timeToDecide('geese', SIZE.geese, x, walkSpeed(x))).toBeGreaterThan(COMING.least); });
  it('the way-finder goes over them, wherever his own hiccup stands', () => {
    for (const ahead of [14, 15.3, 16.6]) for (const head of [0, 0.7, 1.4]) {
      const g = emptyStreet(1910), q = put(g, 'geese', g.run.body.x + ahead), bot = createBot(g, PERFECT, 3); g.run.touched = true; g.run.body.clock = head;
      while (!g.run.fallen && g.run.body.x < q.x + 4) { bot.play(); g.step(); g.drainEvents(); }
      expect(g.run.fallen?.by, `${ahead} m, ${head} s`).toBeUndefined(); expect(g.run.gags).toEqual([]);
    }
  });
  it('are announced before they are seen, and have words in three languages', () => { const g = emptyStreet(1910); put(g, 'geese', g.run.body.x + 14); g.run.body.clock = -99; until(g, () => !!g.view().coming?.length, 4); expect(g.view().coming).toMatchObject([{ id: 'geese' }]); worded('geese'); });
});

describe('the window cleaner\'s bucket', () => {
  const scene = (beat: number, ahead = 10, dist = 1790) => { const g = emptyStreet(dist), b = g.run.body, q = put(g, 'bucket', b.x + BODY.half + ahead); q.beat = beat * BUCKET.every / BUCKET.beats; b.clock = -99; g.run.touched = true; g.run.street.at(b.x).zones.length = 0; return { g, q, b }; };
  const gone = (s: ReturnType<typeof scene>): boolean => { until(s.g, () => !!s.g.run.fallen || s.b.x > s.q.x + 3, 6); return !s.g.run.fallen; };
  it('stands from 1790 m and swings like a pendulum from when he is 9 m away: lowest in the middle, over his hat at both ends', () => {
    expect(FRESH.bucket).toMatchObject({ from: 1790, first: 'bucket' });
    const { g, q, b } = scene(0); until(g, () => q.caught !== undefined, 3); expect(q.x - b.x - BODY.half).toBeCloseTo(BUCKET.wakes, 1); expect(g.view().obstacles[0]!.swing!.angle).toBeCloseTo(0, 1);
    const low = bucketAt(0, 0), end = bucketAt(0, BUCKET.every / 4), back = bucketAt(0, BUCKET.every * 3 / 4); expect(low.x).toBeCloseTo(SIZE.bucket.w / 2, 5); expect(low.y - BUCKET.tall).toBeCloseTo(SIZE.bucket.lo, 2); expect(low.y - BUCKET.tall).toBeGreaterThan(BODY.held + 0.05); expect(low.y - BUCKET.tall).toBeLessThan(BODY.stand);
    expect(end.y - BUCKET.tall).toBeGreaterThan(BODY.stand); expect(back.x).toBeCloseTo(SIZE.bucket.w - end.x, 5); expect(end.x).toBeGreaterThan(low.x + 1);
  });
  it('half the time it is away and he walks on; the other half it finds his head', () => {
    let walked = 0; for (let k = 0; k < BUCKET.beats; k++) { const s = scene(k); if (gone(s)) { walked++; expect(s.g.run.nears).toEqual([]); } else { expect(s.g.run.fallen).toMatchObject({ by: 'bucket', kind: 'bonk' }); expect(excuse(s.g)).toEqual([expect.stringMatching(/^fall\.bucket\.[123]$/)]); } }
    expect(walked).toBeGreaterThanOrEqual(3); expect(walked).toBeLessThanOrEqual(5);
  });
  it('bent knees are always low enough', () => { for (let k = 0; k < BUCKET.beats; k++) { const s = scene(k); until(s.g, () => s.q.x - s.b.x < 0.7, 4); s.g.press(); expect(gone(s), `beat ${k}`).toBe(true); expect(s.b.hold).toBeLessThan(HIC.limit - 0.3); } });
  it('the way-finder knows its swing: at every moment it can begin, and wherever his own hiccup stands, a perfect player gets past, sometimes by doing nothing', () => {
    let quiet = 0;
    for (let k = 0; k < BUCKET.beats; k++) for (const clock of [-99, 0, 0.9]) { const s = scene(k, 13), bot = createBot(s.g, PERFECT, 3); s.b.clock = clock; let touched = false; until(s.g, () => { bot.play(); s.g.drainEvents(); touched ||= s.b.holding; return !!s.g.run.fallen || s.b.x > s.q.x + 3; }, 6); expect(s.g.run.fallen?.by, `beat ${k}, ${clock}`).toBeUndefined(); if (!touched && clock < 0) quiet++; }
    expect(quiet).toBeGreaterThan(2); expect(quiet).toBeLessThan(BUCKET.beats);
  });
  it('has words in three languages', () => worded('bucket'));
});

describe('three children on scooters', () => {
  const x0 = 2010, v = walkSpeed(x0), closing = v + SCOOTERS.speed, apart = SIZE.scooters.w + BLOCK_GAPS['scooters+scooters+scooters']![0]! * v;
  /** The first is `ahead` metres in front of his toes, and the others as far behind as the generator puts them. */
  const scene = (ahead = 14, n = 3, dist = x0) => { const save = createProgress(), g = emptyStreet(dist, { save }), b = g.run.body, kids = Array.from({ length: n }, (_, i) => { const q = put(g, 'scooters', b.x + BODY.half + ahead + i * apart); q.kid = i as 0 | 1 | 2; return q; }); b.clock = -99; g.run.touched = true; g.run.street.at(b.x).zones.length = 0; return { g, b, kids, save }; };
  it('come from 1950 m on, three in a row, and the first one rings before they can be seen', () => {
    expect(FRESH.scooters).toMatchObject({ from: 1950, first: 'scooters+scooters+scooters' });
    const { g, b, kids } = scene(), events = until(g, () => kids[0]!.caught !== undefined, 3); expect(did(events, 'scooters', 'bell')).toBe(true); expect(kids[0]!.x).toBeGreaterThan(b.x + 6.5); expect(g.view().obstacles.map(o => o.kid)).toEqual([0, 1, 2]);
    const x = kids[0]!.x; pass(g, 0.5); expect(x - kids[0]!.x).toBeCloseTo(0.5 * SCOOTERS.speed, 1); expect(did(pass(g, 3), 'scooters', 'bell')).toBe(false); // one bell between them
  });
  it('three small hops, in the same beat, go over all of them, and they look up after him', () => {
    const { g, b, kids, save } = scene(), held = 0.22, h = hicHeight(held), half = (SIZE.scooters.w + 2 * BODY.half) / closing / 2, lands: number[] = [], events: GameEvent[] = [];
    for (const q of kids) { events.push(...until(g, () => (q.x - b.x - BODY.half) / closing <= airTime(h) / 2 - half + held, 8)); events.push(...hold(g, held)); events.push(...until(g, () => q.x < b.x || !!g.run.fallen, 2)); expect(g.view().obstacles.find(o => o.key === q.key)!.whee).toBeGreaterThan(0); events.push(...until(g, () => !b.flying || !!g.run.fallen, 2)); lands.push(g.run.t); expect(g.run.fallen).toBeUndefined(); }
    expect(lands[2]! - lands[1]!).toBeCloseTo(lands[1]! - lands[0]!, 1); expect(lands[1]! - lands[0]!).toBeGreaterThan(airTime(h) + held + 0.25); // room to breathe between two of them
    events.push(...pass(g, 0.4)); expect(did(events, 'scooters', 'whee')).toBe(true); expect(save.met).toContain('scooters'); expect(keys(g)).toContain('note.scooters');
  });
  it('whoever stays on his feet has them go round him, and sits down', () => {
    const { g, kids } = scene(8), x = (): number => kids[1]!.x; until(g, () => !!g.run.fallen, 3); expect(g.run.fallen).toMatchObject({ by: 'scooters', kind: 'trip' }); expect(excuse(g)).toEqual([expect.stringMatching(/^fall\.scooters\.[123]$/)]); const was = x(); pass(g, 1); expect(x()).toBeLessThan(was - 1); // they have somewhere to be
  });
  it('one small hop is enough for each, with 0.16 s or more in which to let go, and time to decide', () => { for (const x of [1750, 1950, 5000]) { expect(shortestHold('scooters', SIZE.scooters, walkSpeed(x))).toBeLessThan(0.25); expect(timeToDecide('scooters', SIZE.scooters, x, walkSpeed(x))).toBeGreaterThan(COMING.least); } });
  it('the way-finder hops all three, wherever his own hiccup stands', () => {
    for (const ahead of [14, 15.7]) for (const head of [0, 0.5, 1, 1.5]) { const { g, b, kids } = scene(ahead), bot = createBot(g, PERFECT, 3); b.clock = head; until(g, () => { bot.play(); g.drainEvents(); return !!g.run.fallen || b.x > kids[2]!.x + 3; }, 9); expect(g.run.fallen?.by, `${ahead} m, ${head} s`).toBeUndefined(); expect(g.run.gags).toEqual([]); }
  });
  it('the street always sends all three', () => {
    let n = 0; for (let seed = 1; seed <= 4; seed++) { const street = createStreet(seed, { later: true, rows: true, kinder: ['scooters'] }), all: Thing[] = []; for (let x = 0; x < 2500; x = street.at(x).door) all.push(...street.at(x).things); all.forEach((t, i) => { if (t.id === 'scooters' && t.kid === 0) { n++; expect(all.slice(i, i + 3).map(q => q.kid)).toEqual([0, 1, 2]); } }); } expect(n).toBeGreaterThanOrEqual(4);
  });
  it('has words in three languages', () => worded('scooters'));
});

describe('the leaf blower', () => {
  /** His wind begins `ahead` metres in front of his toes. */
  const scene = (ahead = 4, save = createProgress()) => { const g = emptyStreet(1800, { save }), b = g.run.body, q = put(g, 'blower', b.x + BODY.half + ahead); b.clock = -99; g.run.touched = true; g.run.street.at(b.x).zones.length = 0; return { g, q, b, save }; };
  const top = (s: ReturnType<typeof scene>, held: number): number => { hold(s.g, held); let y = 0; until(s.g, () => { y = Math.max(y, s.b.y); return !s.b.flying; }, 2); return y; };
  it('stands from 1820 m: the machine shakes before it blows, and it blows for as long as he is in it', () => {
    expect(FRESH.blower).toMatchObject({ from: 1820, first: 'blower', then: ['blower+undrawn'] });
    const { g, q, b, save } = scene(); let events = until(g, () => q.caught !== undefined, 2); expect(did(events, 'blower', 'rev')).toBe(true); expect(g.view().obstacles[0]!.blow).toEqual({ rev: 1, on: 0 }); const t = g.run.t;
    events = until(g, () => q.act > 0, 2); expect(did(events, 'blower', 'blow')).toBe(true); expect(g.run.t - t).toBeGreaterThan(0.45); expect(b.x).toBeCloseTo(q.x, 1); expect(g.view().hik.wind).toBe(true); expect(g.view().obstacles[0]!.blow).toEqual({ rev: 0, on: 1 }); expect(save.met).toContain('blower');
    events = until(g, () => q.off !== undefined, 2); expect(b.x - q.x).toBeCloseTo(BLOWER.reach, 1); expect(g.view().hik.wind).toBeUndefined(); expect(keys(g)).toContain('note.blower'); expect(g.run.fallen).toBeUndefined();
  });
  it('a hiccup in the wind goes 0.7 as high, and is as loud as ever', () => {
    const out = top(scene(9), 0.5), s = scene(0.5); until(s.g, () => s.b.x > s.q.x + 0.3, 1); const lamp = put(s.g, 'lamp', s.b.x + 5.5); const inside = top(s, 0.5); expect(out).toBeCloseTo(hicHeight(0.5), 1); expect(inside / out).toBeCloseTo(BLOWER.part, 2); expect(lamp.startled).toBeGreaterThan(0);
    const own = scene(0.5); until(own.g, () => own.b.x > own.q.x + 1, 1); own.b.clock = 99; let y = 0; until(own.g, () => own.b.flying, 1); until(own.g, () => { y = Math.max(y, own.b.y); return !own.b.flying; }, 2); expect(y).toBeCloseTo(HIC.low * BLOWER.part, 1); // his own, too
  });
  it('the o on the pavement knows about it', () => {
    const s = scene(0.5); until(s.g, () => s.b.x > s.q.x + 0.3, 1); s.g.press(); pass(s.g, 0.4); const o = s.g.view().marks.find(m => m.kind === 'o')!.x; s.g.release(); until(s.g, () => !s.b.flying, 2); expect(s.b.x).toBeCloseTo(o, 0);
  });
  it('a hold that takes him over missing pavement anywhere else does not do it in the wind; a longer one does, and so does a hop before it', () => {
    const over = (held: number, at: number): string | undefined => { const s = scene(6), hole = put(s.g, 'undrawn', s.q.x + 1.4); until(s.g, () => s.b.x >= s.q.x + at - held * v, 4); hold(s.g, held); until(s.g, () => !!s.g.run.fallen || s.b.x > hole.x + hole.w + 1, 3); return s.g.run.fallen && excuse(s.g)[0]; }, v = walkSpeed(1810);
    expect(over(0.2, 1.2)).toMatch(/^fall\.blower\.[123]$/); expect(over(0.6, 0.9)).toBeUndefined(); expect(over(0.75, -0.2)).toBeUndefined();
  });
  it('the way-finder knows the wind: a perfect player gets past it and the hole in it, wherever his own hiccup stands', () => {
    for (let k = 0; k < 8; k++) { const s = scene(11), hole = put(s.g, 'undrawn', s.q.x + 1.4), bot = createBot(s.g, PERFECT, 3); s.b.clock = k * 0.25; until(s.g, () => { bot.play(); s.g.drainEvents(); return !!s.g.run.fallen || s.b.x > hole.x + 6; }, 8); expect(s.g.run.fallen?.by, `clock ${k * 0.25}`).toBeUndefined(); expect(s.g.run.gags).toEqual([]); }
  });
  it('comes with a hole in its wind for whoever knows it, and has words in three languages', () => {
    let n = 0; for (let seed = 1; seed <= 8; seed++) { const street = createStreet(seed, { later: true, rows: true, known: FRESH_IDS }), all: Thing[] = []; for (let x = 0; x < 2500; x = street.at(x).door) all.push(...street.at(x).things); all.forEach((t, i) => { const next = all[i + 1]; if (t.id === 'blower' && next?.id === 'undrawn' && next.x < t.x + BLOWER.reach) { n++; expect(next.x + next.w).toBeLessThan(t.x + BLOWER.reach); } }); } expect(n).toBeGreaterThan(0); worded('blower');
  });
});

describe('the stairs', () => {
  const scene = (ahead = 2, save = createProgress()) => { const g = emptyStreet(1910, { save }), b = g.run.body, q = put(g, 'stairs', b.x + BODY.half + ahead); b.clock = 0.2; g.run.touched = true; g.run.street.at(b.x).zones.length = 0; return { g, q, b, save }; };
  const beat = (STAIRS.steps * 2 * STAIRS.tread) / STAIRS.beats / STAIRS.pace / walkSpeed(1912), what = (events: GameEvent[]): string[] => events.flatMap(e => (e.type === 'thing' && e.id === 'stairs' ? [e.what] : []));
  it('stand from 1850 m: he goes up and down them at a third of his pace, and nothing real comes out of him there', () => {
    expect(FRESH.stairs).toMatchObject({ from: 1850, first: 'stairs' }); expect(SIZE.stairs.w).toBeCloseTo(STAIRS.steps * 2 * STAIRS.tread, 5); expect(beat).toBeGreaterThan(0.36); expect(beat).toBeLessThan(0.45);
    const { g, b, q, save } = scene(0.5); until(g, () => !!g.run.stairs, 1); expect(save.met).toContain('stairs'); b.clock = 99; const t = g.run.t; let high = 0; const events = until(g, () => { high = Math.max(high, g.view().hik.lift ?? 0); return b.x >= q.x + q.w; }, 5);
    expect(events.filter(e => e.type === 'hic')).toEqual([]); expect(g.run.t - t).toBeCloseTo(STAIRS.beats * beat, 1); expect(high).toBeCloseTo(STAIRS.steps * STAIRS.riser, 2); expect(b.clock).toBeLessThan(0.05); expect(b.y).toBe(0); expect(g.run.fallen).toBeUndefined();
    pass(g, 0.2); expect(g.view().hik.lift).toBeUndefined(); expect(g.view().hik.yawn).toBeUndefined();
  });
  it('a tap in each beat plays its note, and all six are worth a rest: his next own hiccup is skipped', () => {
    const { g, b } = scene(0.5); until(g, () => !!g.run.stairs, 1); const events: GameEvent[] = []; pass(g, 0.05);
    for (let i = 0; i < 6; i++) { events.push(...hold(g, 0.1), ...pass(g, 0.02)); expect(g.view().hik.skip).toBeGreaterThan(0); expect(g.view().obstacles[0]!.lit).toBeGreaterThanOrEqual(2 * i); expect(g.view().obstacles[0]!.lit).toBeLessThan(2 * i + 2); events.push(...pass(g, beat - 0.12)); }
    events.push(...pass(g, 0.2)); expect(what(events)).toEqual(['note0', 'note1', 'note2', 'note3', 'note4', 'note5', 'all']); expect(b.clock).toBeLessThan(-1.5); expect(g.run.stairs).toBeUndefined(); expect(keys(g)).toContain('note.stairs'); expect(events.some(e => e.type === 'hic')).toBe(false);
  });
  it('a beat without one is a stubbed toe, and no more than that; two taps in one beat are one note', () => {
    const { g, b, q } = scene(0.5), walked = until(g, () => b.x > q.x + q.w + 0.1, 5); expect(what(walked)).toEqual(['foot', ...Array<string>(6).fill('stub')]); expect(g.run.fallen).toBeUndefined();
    const two = scene(0.5); until(two.g, () => !!two.g.run.stairs, 1); const events = [...hold(two.g, 0.05), ...pass(two.g, 0.05), ...hold(two.g, 0.05), ...pass(two.g, 0.05)]; expect(what(events)).toEqual(['note0']);
  });
  it('a hiccup from in front of them comes down on them, wherever that is; and what he was holding begins again behind them', () => {
    const { g, b, q } = scene(2); hold(g, 0.6); until(g, () => !b.flying, 2); expect(b.x).toBeGreaterThan(q.x); expect(b.x).toBeLessThan(q.x + q.w); expect(g.run.stairs).toBeDefined(); expect(g.view().hik.lift).toBeGreaterThan(0);
    const held = scene(0.6); held.g.press(); until(held.g, () => held.b.x > held.q.x + held.q.w, 5); expect(held.b.hold).toBeLessThan(0.05); expect(held.b.holding).toBe(true); pass(held.g, 0.3); expect(held.g.release()).toBeUndefined(); expect(held.b.flying).toBe(true);
  });
  it('the x on the pavement knows that his hiccup waits until he is off them', () => {
    const { g, b, q } = scene(1); b.clock = 1.7; pass(g, 0.02); const x = g.view().marks.find(m => m.kind === 'x' && !m.edge)?.x; if (x !== undefined) expect(x).toBeGreaterThan(q.x + q.w); until(g, () => b.x > q.x + q.w, 5); expect(until(g, () => b.flying, 3).filter(e => e.type === 'hic')).toMatchObject([{ how: 'own' }]);
  });
  it('the way-finder knows how long they take: a perfect player gets past what stands behind them', () => {
    for (let k = 0; k < 6; k++) { const s = scene(11), bin = put(s.g, 'bin', s.q.x + s.q.w + 9), bot = createBot(s.g, PERFECT, 3); s.b.clock = k * 0.35; until(s.g, () => { bot.play(); s.g.drainEvents(); return !!s.g.run.fallen || s.b.x > bin.x + 3; }, 12); expect(s.g.run.fallen?.by, `clock ${k * 0.35}`).toBeUndefined(); expect(s.g.run.gags).toEqual([]); }
  });
  it('have words in three languages', () => worded('stairs'));
});

describe('from 1500 m to 2100 m every street is proved, with these on it', () => {
  const MINE = ['duckling', 'photo', 'geese', 'bucket', 'scooters', 'blower', 'stairs'] as ObstacleId[], FAR = 2100, streets = [1, 2, 3, 4, 5, 6].map(seed => createStreet(seed, { later: true, rows: true, known: FRESH_IDS, ...(seed % 2 ? {} : { kinder: MINE }) }));
  const mine = function* (): Generator<[number, Street, Stretch]> { for (const [i, street] of streets.entries()) for (let x = 0; x < FAR; x = street.at(x).door) { const s = street.at(x); if (s.things.some(t => MINE.includes(t.id))) yield [i + 1, street, s]; } };
  it('the way that was found is walked on the real game', () => {
    const met = new Set<ObstacleId>(); for (const [seed, street, s] of mine()) { for (const t of s.things) met.add(t.id); const fell = replay(street, s, s.ways[0]!); if (fell) expect.fail(`seed ${seed}, ${s.from} m: ${fell}`); }
    expect(MINE.filter(id => !met.has(id))).toEqual([]);
  });
  it('and every release in it may be 0.04 s early or late', () => {
    const OFF = PROOF.margin - STEP;
    for (const [seed, street, s] of mine()) for (let f: Foothold | undefined = s.ways[0]; f?.before; f = f.before) if (!f.own && f.lid === undefined) for (const off of [-OFF, OFF]) { const fell = replay(street, s, f, off); if (fell) expect.fail(`seed ${seed}, ${s.from} m, release at ${f.hop.t.toFixed(2)} s: ${fell}`); }
  });
  it('a perfect player is not stopped by any of it: 4 streets', () => {
    for (let seed = 1; seed <= 4; seed++) { const g = createGame({ seed, dist: 1500, later: true, rows: true, save: { ...createProgress(), met: [...MEETS] } }), bot = createBot(g, PERFECT, seed); g.run.touched = true; while (!g.run.fallen && g.run.body.x < FAR) { bot.play(); g.step(); g.drainEvents(); } expect(g.run.fallen?.by, `seed ${seed} at ${g.run.body.x.toFixed(0)} m`).toBeUndefined(); expect(g.run.gags, `seed ${seed}`).toEqual([]); }
  });
});
