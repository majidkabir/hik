// Band C of the further things, from 1760 m (39 to 45): the rule of each. What all of them share (who meets what, and where; the proof of every street; the save) is in tests/further.test.ts, which goes through FRESH.
import { describe, expect, it } from 'vitest';
import type { GameEvent } from '../src/contract';
import { translate } from '../src/content/strings';
import { keep, load } from '../src/app/saves';
import { createProgress } from '../src/core/run';
import { createBot, PERFECT } from '../src/core/bot';
import { releaseWindow, timeToDecide } from '../src/core/gaps';
import { walkSpeed } from '../src/core/physics';
import { bucketAt, geeseUnder } from '../src/core/way';
import { BODY, BUCKET, COMING, DUCKLING, FRESH, GEESE, HIC, PHOTO, PHOTOS, SIZE } from '../src/core/tuning';
import { emptyStreet, hold, pass, put, until } from './play';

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
