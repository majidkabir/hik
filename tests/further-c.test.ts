// Band B of the further things, from 1310 m: the squeaky shoe, the robot mower, the hungry letterbox, the wheelbarrow of leaves, the kite string and the neighbour with a cure.
// What all further things share (who meets what, and where; the proof of every street to 1500 m; the save) is in tests/further.test.ts, which goes through FRESH.
import { describe, expect, it } from 'vitest';
import type { GameEvent } from '../src/contract';
import { translate } from '../src/content/strings';
import { airTime, hicHeight } from '../src/core/physics';
import { createProgress } from '../src/core/run';
import { createBot, PERFECT } from '../src/core/bot';
import { createStreet } from '../src/core/street';
import type { Thing } from '../src/core/things';
import { exitTime } from '../src/core/gaps';
import { BLOCK_GAPS, BODY, CURE, FRESH, FRESH_IDS, HIC, KITE, LEAVES, LETTERBOX, MOWER, NEW, SIZE, SQUEAK, stringAt } from '../src/core/tuning';
import { mowing } from '../src/core/way';
import { emptyStreet, hold, pass, put, until } from './play';

const has = (events: GameEvent[], type: GameEvent['type']): boolean => events.some(e => e.type === type), hicsOf = (events: GameEvent[]): number => events.filter(e => e.type === 'hic').length;

describe('the squeaky shoe', () => {
  /** A parcel `ahead` metres in front of his toes. His own hiccup is a long way off. */
  const scene = (ahead = 2, dist = 1320, save = createProgress()) => { const g = emptyStreet(dist, { save }), b = g.run.body, q = put(g, 'squeak', b.x + BODY.half + ahead); b.clock = -9; g.run.touched = true; return { g, q, b, save }; };
  it('stands from 1310 m, alone the first time, and 200 m sooner for a save that has met it', () => {
    expect(FRESH.squeak).toMatchObject({ from: 1310, first: 'squeak' }); expect(FRESH.squeak!.from - NEW.sooner).toBe(1110);
  });
  it('is a parcel that he walks into: it opens, and the shoe is on for 20 s', () => {
    const { g, q, b, save } = scene(2), events = until(g, () => !!g.run.squeak, 2);
    expect(events).toContainEqual({ type: 'squeak', on: true }); expect(b.x + BODY.half).toBeCloseTo(q.x, 1); expect(g.run.fallen).toBeUndefined();
    expect(g.view().hik.squeak).toBeCloseTo(SQUEAK.lasts, 1); pass(g, SQUEAK.opens + 0.02); expect(g.view().obstacles.find(o => o.id === 'squeak')!.unwrapped).toBe(1); pass(g, 0.4); expect(save.met).toContain('squeak');
    b.clock = -99; const later = pass(g, SQUEAK.lasts - SQUEAK.opens - 0.5); expect(g.run.squeak).toBeGreaterThan(0); expect(has(later, 'squeak')).toBe(false);
    expect(pass(g, 0.2)).toContainEqual({ type: 'squeak', on: false }); expect(g.view().hik.squeak).toBeUndefined();
  });
  it('is left shut by whoever hops it, and never ends a walk', () => {
    const { g, q, b } = scene(1.2); hold(g, 0.12); pass(g, 0.9);
    expect(b.x).toBeGreaterThan(q.x + q.w); expect(g.run.squeak).toBeFalsy(); expect(q.caught).toBeUndefined(); expect(g.run.fallen).toBeUndefined();
    const down = scene(2.55); hold(down.g, 0.1); pass(down.g, 0.7); expect(down.g.run.squeak).toBeGreaterThan(0); // comes down on it: that is walking into it
  });
  it('squeaks at every second step, and only while it is on', () => {
    const { g, b } = scene(1), steps = (e: GameEvent[]) => e.filter((x): x is Extract<GameEvent, { type: 'step' }> => x.type === 'step');
    expect(steps(pass(g, 0.1)).some(x => x.squeak)).toBe(false); until(g, () => !!g.run.squeak, 2);
    const walked = steps(pass(g, 3)), loud = walked.filter(x => x.squeak).length;
    expect(walked.length).toBeGreaterThan(8); expect(Math.abs(loud - walked.length / 2)).toBeLessThanOrEqual(1);
    b.clock = -99; pass(g, SQUEAK.lasts); expect(steps(pass(g, 2)).some(x => x.squeak)).toBe(false);
  });
  it('lets everything hear him coming: the cat is off and takes its bin with it, without a hiccup', () => {
    const { g, b } = scene(1), cat = put(g, 'cat', b.x + 14), bin = put(g, 'bin', b.x + 19.5); bin.cats = true;
    const events = until(g, () => !!bin.flat, 5);
    expect(has(events, 'hic')).toBe(false); expect(has(events, 'catOff')).toBe(true); expect(cat.off).toBeGreaterThan(0);
    until(g, () => b.x > bin.x + bin.w + 1, 4); expect(g.run.fallen).toBeUndefined();
    const quiet = emptyStreet(1320), c = put(quiet, 'cat', quiet.run.body.x + 6); quiet.run.body.clock = -9; pass(quiet, 0.8); expect(c.off).toBeUndefined(); // without the shoe it sleeps on
  });
  it('and the pigeons are up before he is there, so his hat stays; the bicycles go over by themselves', () => {
    const { g, b } = scene(1), birds = put(g, 'pigeons', b.x + 12), bikes = put(g, 'bikes', b.x + 20);
    const events = until(g, () => birds.off !== undefined, 4); expect(events).toContainEqual({ type: 'pigeons', hat: false }); expect(birds.x - b.x - BODY.half).toBeGreaterThan(4.5);
    until(g, () => b.x > bikes.x + bikes.w + 1, 6); expect(g.run.hat).toBeUndefined(); expect(g.run.fallen).toBeUndefined(); expect(has(events, 'hic')).toBe(false);
  });
  it('is not heard while he is in the air: it squeaks when he steps on it', () => {
    const { g, b } = scene(1); until(g, () => !!g.run.squeak, 2); const birds = put(g, 'pigeons', b.x + BODY.half + 6.5);
    b.clock = 2.5; until(g, () => b.flying, 1); expect(birds.x - b.x - BODY.half).toBeGreaterThan(5.2); // his own hiccup, further away than they hear one
    until(g, () => birds.x - b.x - BODY.half < 4.7, 1); expect(b.flying).toBe(true); expect(birds.off).toBeUndefined();
    until(g, () => !b.flying, 1); pass(g, 0.02); expect(birds.off).toBeGreaterThanOrEqual(0);
  });
  it('the pavement says what it is called the first time, the house what it thinks of it after that, and it is his excuse while it lasts', () => {
    const first = scene(1); first.q.kinder = true; pass(first.g, 0.05); expect(first.g.view().texts.map(t => t.key)).toContain('name.squeak'); // the first one that a save meets has its name written behind it
    const { g, b } = scene(1, 1320, { ...createProgress(), met: ['squeak'] }); until(g, () => !!g.run.squeak, 2); expect(g.view().texts.map(t => t.key)).toContain('note.squeak');
    g.run.street.at(b.x).zones.length = 0; put(g, 'crossout', b.x + 4); until(g, () => !!g.run.fallen, 3); expect(g.run.fallen!.by).toBe('crossout');
    expect(g.view().texts.map(t => t.key).filter(k => k.startsWith('fall.'))).toEqual([expect.stringMatching(/^fall\.squeak\.[123]$/)]);
    for (const lang of ['en', 'da', 'fa'] as const) for (const key of ['name.squeak', 'note.squeak', 'fall.squeak.1', 'fall.squeak.2', 'fall.squeak.3'] as const) expect(translate(lang, key).length).toBeGreaterThan(3);
  });
});

describe('the robot mower', () => {
  /** A mower `ahead` metres in front of his toes, so far into its round when it begins. His own hiccup is a long way off. */
  const scene = (beat: number, ahead = 10, dist = 1350) => { const g = emptyStreet(dist), b = g.run.body, q = put(g, 'mower', b.x + BODY.half + ahead); q.beat = beat; b.clock = -9; g.run.touched = true; return { g, q, b }; };
  it('stands from 1340 m, and its round begins when he is 7 m away: 1.5 s on the grass, 0.9 s on the pavement', () => {
    expect(FRESH.mower).toMatchObject({ from: 1340, first: 'mower' });
    const { g, q, b } = scene(0); until(g, () => q.caught !== undefined, 3); expect(q.x - b.x - BODY.half).toBeCloseTo(MOWER.wakes, 1); expect(q.act).toBe(0);
    const quiet = pass(g, MOWER.in - 0.02); expect(q.act).toBe(0); expect(has(quiet, 'mower')).toBe(false); expect(g.view().obstacles[0]!.round).toBeCloseTo(MOWER.in - 0.02, 1);
    expect(pass(g, 0.04)).toContainEqual({ type: 'mower', out: true }); expect(q.act).toBe(1);
    expect(mowing(0, MOWER.in + MOWER.out - 0.01)).toBe(true); expect(mowing(0, MOWER.in + MOWER.out + 0.01)).toBe(false); expect(mowing(0.4, MOWER.in - 0.39)).toBe(true); // and in again
  });
  it('is seen coming 0.75 s before it is in the way: the lamp, and then the drive', () => { expect(MOWER.tell).toBeGreaterThanOrEqual(0.45); expect(MOWER.tell + MOWER.drives).toBeLessThan(MOWER.in); });
  it('on the grass it is in nobody\'s way; on the pavement he falls over it, or hops it like a low bin', () => {
    const v = emptyStreet(1350).run.street.speed(1350), there = 7 / v; // seconds from its beginning until his toes are at it
    const grass = scene(MOWER.in + MOWER.out - there + 0.1, 7.2); pass(grass.g, there + 0.8); expect(grass.g.run.fallen).toBeUndefined(); expect(grass.b.x).toBeGreaterThan(grass.q.x + grass.q.w + 0.5); expect(grass.g.run.nears).toEqual([]);
    const out = scene(MOWER.in - there + 0.3, 7.2); until(out.g, () => !!out.g.run.fallen, 3); expect(out.g.run.fallen).toMatchObject({ by: 'mower', kind: 'trip' }); expect(out.q.act).toBe(1);
    expect(out.g.view().texts.map(t => t.key).filter(k => k.startsWith('fall.'))).toEqual([expect.stringMatching(/^fall\.mower\.[123]$/)]);
    const hop = scene(MOWER.in - there + 0.3, 7.2); pass(hop.g, 7.2 / v + (hop.q.w + 2 * BODY.half) / v / 2 - airTime(hicHeight(0.3)) / 2 - 0.3); hold(hop.g, 0.3); pass(hop.g, 0.8); expect(hop.g.run.fallen).toBeUndefined(); expect(hop.b.x).toBeGreaterThan(hop.q.x + hop.q.w);
  });
  it('the way-finder knows its round: at every moment it can begin, a perfect player gets past, sometimes by doing nothing', () => {
    let walked = 0, hopped = 0;
    for (let k = 0; k < MOWER.beats; k++) for (const dist of [1350, 1700]) {
      const { g, q } = scene(k * (MOWER.in + MOWER.out) / MOWER.beats, 12, dist), bot = createBot(g, PERFECT, 3); let hics = 0;
      until(g, () => { bot.play(); for (const e of g.drainEvents()) if (e.type === 'hic') hics++; return !!g.run.fallen || g.run.body.x > q.x + 2; }, 6);
      expect(g.run.fallen, `beat ${k}`).toBeUndefined(); if (hics) hopped++; else walked++;
    }
    expect(walked).toBeGreaterThan(3); expect(hopped).toBeGreaterThan(1);
  });
  it('has words in three languages', () => { for (const lang of ['en', 'da', 'fa'] as const) for (const key of ['name.mower', 'note.mower', 'fall.mower.1', 'fall.mower.2', 'fall.mower.3'] as const) expect(translate(lang, key).length).toBeGreaterThan(3); });
});

describe('the hungry letterbox', () => {
  /** Two letterboxes, the first `ahead` metres in front of his toes and the second `apart` metres behind it. His own hiccup is a long way off. */
  const scene = (ahead = 2, apart = 6, save = createProgress()) => { const g = emptyStreet(1400, { save }), b = g.run.body, one = put(g, 'letterbox', b.x + BODY.half + ahead), two = put(g, 'letterbox', one.x + apart); two.gives = true; b.clock = -9; g.run.touched = true; return { g, b, one, two }; };
  it('stands from 1370 m, always in twos, and is in nobody\'s way', () => {
    expect(FRESH.letterbox).toMatchObject({ from: 1370, first: 'letterbox+letterbox' }); expect(BLOCK_GAPS['letterbox+letterbox']![0]).toBeGreaterThan(0.9);
    const { g, b, two } = scene(); until(g, () => b.x > two.x + 2, 5); expect(g.run.fallen).toBeUndefined();
  });
  it('eats his hat as he goes by, and the next one gives it back', () => {
    const { g, b, one, two } = scene(); expect(g.view().hik.bare).toBeUndefined();
    pass(g, 0.2); expect(g.view().obstacles[0]!.post!.want).toBeGreaterThan(0); // it has seen the hat
    expect(until(g, () => !!g.run.posted, 2)).toContainEqual({ type: 'post', back: false }); expect(b.x).toBeCloseTo(one.x + one.w / 2, 1); expect(g.view().hik.bare).toBe(true);
    pass(g, LETTERBOX.eats + 0.02); expect(g.view().obstacles[0]!.post).toMatchObject({ eat: 1, full: true, want: 0 });
    expect(until(g, () => g.run.posted?.back !== undefined, 3)).toContainEqual({ type: 'post', back: true }); expect(b.x).toBeCloseTo(two.x + two.w / 2, 1);
    expect(g.view().obstacles.find(o => o.post?.give !== undefined)).toBeDefined(); expect(g.view().hik.bare).toBe(true); // until it has landed
    pass(g, LETTERBOX.gives + 0.02); expect(g.run.posted).toBeUndefined(); expect(g.view().hik.bare).toBeUndefined(); expect(g.run.fallen).toBeUndefined();
  });
  it('takes only a hat of his own that is on his head; the second one never eats', () => {
    const cones = scene(); cones.g.run.hats = 1; until(cones.g, () => cones.b.x > cones.one.x + 1, 2); expect(cones.g.run.posted).toBeUndefined();
    const { g, b, one, two } = scene(); one.gives = true; until(g, () => b.x > two.x + 1, 4); expect(g.run.posted).toBeUndefined();
  });
  it('without the hat the cones do not know him: a cone between the two catches no hiccup', () => {
    const { g, b, one } = scene(1, 12), cone = put(g, 'cone', one.x + 5.5); cone.posted = true;
    until(g, () => !!g.run.posted, 2); const events = hold(g, 0.15); pass(g, 0.3); expect(hicsOf(events)).toBe(1); expect(cone.x - b.x).toBeLessThan(4); expect(cone.caught).toBeUndefined();
    const known = emptyStreet(1400), c = put(known, 'cone', known.run.body.x + 3); known.run.body.clock = -9; hold(known, 0.15); expect(c.caught).toBe(0); // with his hat on, it catches it
  });
  it('if he never gets to the second one, the post brings the hat back; and his hat in the post is his excuse', () => {
    const { g, b, two } = scene(); two.x += 500; until(g, () => !!g.run.posted, 2); pass(g, LETTERBOX.lost - 0.5); expect(g.run.posted).toBeDefined(); pass(g, 1 + LETTERBOX.gives); expect(g.run.posted).toBeUndefined();
    const fell = scene(); until(fell.g, () => !!fell.g.run.posted, 2); fell.g.run.street.at(fell.b.x).zones.length = 0; put(fell.g, 'crossout', fell.b.x + 3); until(fell.g, () => !!fell.g.run.fallen, 3);
    expect(fell.g.view().texts.map(t => t.key).filter(k => k.startsWith('fall.'))).toEqual([expect.stringMatching(/^fall\.letterbox\.[123]$/)]); expect(b.x).toBeGreaterThan(0);
  });
  it('the street puts a second one behind every first, 1.3 s on, and from then on cones between them where the street is made of cones', () => {
    let pairs = 0, cones = 0;
    for (let seed = 1; seed <= 6; seed++) {
      const street = createStreet(seed, { later: true, rows: true, known: FRESH_IDS, kinder: ['letterbox'] }), all: Thing[] = []; for (let x = 0; x < 2600; x = street.at(x).door) all.push(...street.at(x).things);
      all.forEach((t, i) => {
        if (t.id !== 'letterbox' || t.gives) return;
        const j = all.findIndex((u, n) => n > i && u.id === 'letterbox'), between = all.slice(i + 1, j); pairs++;
        expect(j, `seed ${seed}`).toBeGreaterThan(i); expect(all[j]!.gives).toBe(true); expect(between.every(u => u.id === 'cone' && u.posted), `seed ${seed} at ${t.x.toFixed(0)}`).toBe(true); cones += between.length;
        if (between.length) expect(street.spot(t.x).place).toBe(NEW.cones);
      });
      expect(all.filter(t => t.id === 'cone' && t.posted).every(t => { const i = all.indexOf(t); return all.slice(0, i).reverse().find(u => u.id !== 'cone')?.id === 'letterbox'; })).toBe(true);
    }
    expect(pairs).toBeGreaterThanOrEqual(6); // the first one that a save meets is the next thing chosen
  });
  it('has words in three languages, and the house has its say when the hat is back', () => {
    for (const lang of ['en', 'da', 'fa'] as const) for (const key of ['name.letterbox', 'note.letterbox', 'fall.letterbox.1', 'fall.letterbox.2', 'fall.letterbox.3'] as const) expect(translate(lang, key).length).toBeGreaterThan(3);
    const { g, b, two } = scene(2, 6, { ...createProgress(), met: ['letterbox'] }); until(g, () => b.x > two.x + 0.5, 4); expect(g.view().texts.map(t => t.key)).toContain('note.letterbox');
  });
});

describe('the wheelbarrow of leaves', () => {
  /** A wheelbarrow `ahead` metres in front of his toes. His own hiccup is a long way off. */
  const scene = (ahead = 2, save = createProgress()) => { const g = emptyStreet(1410, { save }), b = g.run.body, q = put(g, 'leaves', b.x + BODY.half + ahead); b.clock = -9; g.run.touched = true; return { g, b, q }; };
  it('stands from 1400 m and never ends a walk: whoever walks into it has leaves over the whole picture for a second', () => {
    expect(FRESH.leaves).toMatchObject({ from: 1400, first: 'leaves' });
    const { g, b, q } = scene(); expect(g.view().leaves).toBeUndefined();
    expect(until(g, () => !!g.run.leaves, 2)).toContainEqual({ type: 'leaves' }); expect(b.x + BODY.half).toBeCloseTo(q.x, 1); expect(g.view().leaves).toBeCloseTo(0, 1);
    pass(g, LEAVES.blind / 2); expect(g.view().leaves).toBeCloseTo(0.5, 1); expect(g.view().obstacles[0]!.burst).toBeLessThan(0.5);
    pass(g, LEAVES.blind / 2 + 0.02); expect(g.view().leaves).toBeUndefined(); expect(g.run.fallen).toBeUndefined(); expect(b.x).toBeGreaterThan(q.x + q.w); expect(q.caught).toBeGreaterThan(LEAVES.settles / 2); // and the barrow is empty by the time it is out of the picture
  });
  it('coming down in it is the same; jumping it clean, he sees everything', () => {
    const { g, b, q } = scene(2.2); hold(g, 0.1); expect(until(g, () => !!g.run.leaves || b.x > q.x + q.w + 1, 2)).toContainEqual({ type: 'leaves' }); expect(b.flying).toBe(true); pass(g, 1); expect(g.run.fallen).toBeUndefined();
    const clean = scene(5), v = clean.g.run.street.speed(1410), h = hicHeight(0.45); pass(clean.g, 5 / v + (clean.q.w + 2 * BODY.half) / v / 2 - airTime(h) / 2 - 0.45); const events = [...hold(clean.g, 0.45), ...pass(clean.g, 1)];
    expect(has(events, 'leaves')).toBe(false); expect(clean.g.run.leaves).toBeFalsy(); expect(clean.b.x).toBeGreaterThan(clean.q.x + clean.q.w); expect(clean.q.caught).toBeUndefined();
  });
  it('the street stays empty behind it until he can see again, and 0.45 s more', () => {
    const v = 4.7, through = (SIZE.leaves.w + 2 * BODY.half) / v; // from his toes at it to his heels out of it
    expect(exitTime('leaves', SIZE.leaves, v) + through).toBeGreaterThanOrEqual(LEAVES.blind + 0.45);
    for (let seed = 1; seed <= 4; seed++) { // and on the streets that the generator makes nothing is drawn closer than that, not even just before a door
      const street = createStreet(seed, { later: true, rows: true, kinder: ['leaves'] }); for (let x = 0; x < 1700; x = street.at(x).door) street.at(x).things.forEach((t, i, all) => { const next = all[i + 1]; if (t.id === 'leaves' && next) expect((next.x - t.x) / street.speed(t.x), `seed ${seed}`).toBeGreaterThan(LEAVES.blind + 0.45); });
    }
  });
  it('leaves in his eyes are his excuse while they last; the house has its say the second time', () => {
    const { g, b } = scene(1); until(g, () => !!g.run.leaves, 2); g.run.street.at(b.x).zones.length = 0; put(g, 'crossout', b.x + 1.5); until(g, () => !!g.run.fallen, 2);
    expect(g.run.fallen!.by).toBe('crossout'); expect(g.view().texts.map(t => t.key).filter(k => k.startsWith('fall.'))).toEqual([expect.stringMatching(/^fall\.leaves\.[123]$/)]);
    const known = scene(1, { ...createProgress(), met: ['leaves'] }); until(known.g, () => !!known.g.run.leaves, 2); expect(known.g.view().texts.map(t => t.key)).toContain('note.leaves');
    for (const lang of ['en', 'da', 'fa'] as const) for (const key of ['name.leaves', 'note.leaves', 'fall.leaves.1', 'fall.leaves.2', 'fall.leaves.3'] as const) expect(translate(lang, key).length).toBeGreaterThan(3);
  });
});

describe('the kite string', () => {
  /** A kite string whose peg is `ahead` metres in front of the middle of his feet. His own hiccup is a long way off. */
  const scene = (ahead = 6) => { const g = emptyStreet(1440), b = g.run.body, q = put(g, 'kite', b.x + ahead); b.clock = -9; g.run.touched = true; return { g, b, q, v: g.run.street.speed(1440) }; };
  it('stands from 1430 m and slants: low by the peg, at the height of his head 1.1 m to 1.75 m on, over his hat after that', () => {
    expect(FRESH.kite).toMatchObject({ from: 1430, first: 'kite' }); expect(stringAt(0)).toBe(KITE.lo); expect(stringAt(KITE.over)).toBeLessThan(HIC.low - 0.3); // the smallest hiccup gets over the low end
    expect(stringAt(KITE.duck[0])).toBeCloseTo(SIZE.kite.lo, 1); expect(SIZE.kite.lo).toBeGreaterThan(BODY.held + 0.05); expect(stringAt(KITE.duck[1])).toBeGreaterThan(BODY.stand); expect(SIZE.kite.w).toBe(KITE.duck[1]);
  });
  it('whoever does nothing walks into it at head height, not at the peg', () => {
    const { g, b, q } = scene(3); until(g, () => !!g.run.fallen, 3); expect(g.run.fallen).toMatchObject({ by: 'kite', kind: 'bonk' }); expect(b.x + BODY.half).toBeGreaterThan(q.x + KITE.duck[0]); expect(b.x + BODY.half).toBeLessThan(q.x + KITE.duck[0] + 0.1);
    expect(g.view().texts.map(t => t.key).filter(k => k.startsWith('fall.'))).toEqual([expect.stringMatching(/^fall\.kite\.[123]$/)]);
  });
  it('early: a small hiccup over its low end, and the rest of it is behind him', () => {
    const { g, b, q, v } = scene(6), air = airTime(hicHeight(0.12)); pass(g, (6 + KITE.over / 2) / v - air / 2 - 0.12); const events = [...hold(g, 0.12), ...until(g, () => b.x > q.x + 3, 2)];
    expect(events).toContainEqual({ type: 'kite', over: true }); expect(g.run.fallen).toBeUndefined(); expect(q.harmless).toBe(true); expect(b.holding).toBe(false);
  });
  it('late: under it with bent knees, and he lets go when he is out', () => {
    const { g, b, q, v } = scene(6); pass(g, (6 + KITE.duck[0] - BODY.half) / v - 0.15); g.press(); const events = until(g, () => b.x - BODY.half > q.x + q.w + 0.05, 2); g.release(); pass(g, 0.5);
    expect(events).toContainEqual({ type: 'kite', over: false }); expect(g.run.fallen).toBeUndefined(); expect(q.under).toBe(true); expect(g.run.hatOff).toBe(0);
  });
  it('a hiccup that begins too late for the peg does not count as stepping over: he is in the string', () => {
    const { g, q, v } = scene(6); pass(g, (6 + 0.2) / v - 0.12); hold(g, 0.12); until(g, () => !!g.run.fallen || g.run.body.x > q.x + 3, 2); expect(q.under).toBe(true); expect(g.run.fallen?.by).toBe('kite');
  });
  it('the way-finder knows both ways: a perfect player gets past it wherever his own hiccup falls, and so does the way through 3 streets', () => {
    for (let k = 0; k < 8; k++) {
      const { g, b, q } = scene(12), bot = createBot(g, PERFECT, 3); b.clock = k * 0.3;
      until(g, () => { bot.play(); g.drainEvents(); return !!g.run.fallen || b.x > q.x + 4; }, 6); expect(g.run.fallen, `clock ${k}`).toBeUndefined();
    }
  });
  it('has words in three languages', () => { for (const lang of ['en', 'da', 'fa'] as const) for (const key of ['name.kite', 'note.kite', 'fall.kite.1', 'fall.kite.2', 'fall.kite.3'] as const) expect(translate(lang, key).length).toBeGreaterThan(3); });
});

describe('the neighbour with a cure', () => {
  /** His fence begins `ahead` metres in front of his toes. His own hiccup is a long way off. */
  const scene = (ahead = 7, save = createProgress()) => { const g = emptyStreet(1410, { save }), b = g.run.body, q = put(g, 'cure', b.x + BODY.half + ahead); b.clock = -9; g.run.touched = true; return { g, b, q, v: g.run.street.speed(1410) }; };
  const talk = (g: ReturnType<typeof emptyStreet>): number => g.view().obstacles.find(o => o.id === 'cure')!.cure!.talk;
  it('stands from 1460 m, in nobody\'s way, and says what to do 0.9 s before his fence', () => {
    expect(FRESH.cure).toMatchObject({ from: 1460, first: 'cure' }); expect(SIZE.cure.w).toBe(SIZE.hammock.w); expect(SIZE.cure.lo).toBeLessThan(BODY.stand); // for the way-finder, a hammock that hangs low: the proved way holds its breath along it
    const { g, b, q, v } = scene(); expect(talk(g)).toBe(0);
    expect(until(g, () => !!q.called, 2)).toContainEqual({ type: 'cure', phase: 'says' }); expect(q.x - b.x - BODY.half).toBeCloseTo(CURE.tells, 1);
    until(g, () => talk(g) > 0.3, 2); expect((q.x - b.x - BODY.half) / v).toBeGreaterThan(0.45 + BODY.duckTime + 0.3); // the bubble is up: time to read it, and to get a finger down
    until(g, () => b.x > q.x + q.w + 1, 3); expect(g.run.fallen).toBeUndefined();
  });
  it('whoever holds his breath from the first picket to the last has done it: a nod, and nothing else', () => {
    const { g, b, q, v } = scene(); pass(g, 7 / v - 0.12); g.press(); const events = until(g, () => q.caught !== undefined, 2); g.release();
    expect(events).toContainEqual({ type: 'cure', phase: 'did' }); expect(b.x - BODY.half).toBeCloseTo(q.x + q.w, 1); expect(b.afters).toBe(0); expect(b.hold).toBeLessThan(HIC.limit - 0.3); // and room to spare before it slips
    expect(g.view().obstacles.find(o => o.id === 'cure')!.cure).toEqual({ talk: 1, verdict: 'did' }); pass(g, 1); expect(g.run.fallen).toBeUndefined();
  });
  it('whoever does not, gets it double: one more small hiccup a second later, which a touch swallows', () => {
    const { g, b, q } = scene(), events = until(g, () => q.caught !== undefined, 3); expect(events).toContainEqual({ type: 'cure', phase: 'didnt' }); expect(b.x + BODY.half).toBeCloseTo(q.x, 1); expect(b.afters).toBe(1);
    expect(g.view().obstacles.find(o => o.id === 'cure')!.cure!.verdict).toBe('didnt');
    const out = until(g, () => b.flying, 1.2).filter(e => e.type === 'hic'); expect(out).toMatchObject([{ how: 'after' }]); expect(g.run.t).toBeGreaterThan(0); expect(b.afters).toBe(0); expect(g.run.fallen).toBeUndefined();
    const calm = scene(); until(calm.g, () => calm.q.caught !== undefined, 3); pass(calm.g, 0.5); hold(calm.g, 0.1); expect(calm.b.afters).toBe(0); // swallowed
    const late = scene(); pass(late.g, 7 / late.v - 0.12); late.g.press(); pass(late.g, 0.4); late.g.release(); pass(late.g, 0.05); expect(late.q.did).toBe(false); // letting go half-way along the fence is not doing it
  });
  it('the cure is his excuse for three seconds after not taking it; the house has its say the second time', () => {
    const { g, b, q } = scene(3); until(g, () => q.caught !== undefined, 2); g.run.street.at(b.x).zones.length = 0; b.afters = 0; b.clock = -9; put(g, 'crossout', b.x + 3); until(g, () => !!g.run.fallen, 3);
    expect(g.view().texts.map(t => t.key).filter(k => k.startsWith('fall.'))).toEqual([expect.stringMatching(/^fall\.cure\.[123]$/)]);
    const known = scene(3, { ...createProgress(), met: ['cure'] }); until(known.g, () => known.q.caught !== undefined, 2); expect(known.g.view().texts.map(t => t.key)).toContain('note.cure');
    for (const lang of ['en', 'da', 'fa'] as const) for (const key of ['name.cure', 'note.cure', 'fall.cure.1', 'fall.cure.2', 'fall.cure.3'] as const) expect(translate(lang, key).length).toBeGreaterThan(3);
  });
  it('the way-finder holds its breath: a perfect player always gets a nod', () => {
    for (let k = 0; k < 6; k++) {
      const { g, b, q } = scene(12), bot = createBot(g, PERFECT, 3); b.clock = k * 0.4;
      until(g, () => { bot.play(); g.drainEvents(); return !!g.run.fallen || b.x > q.x + q.w + 3; }, 6); expect(g.run.fallen, `clock ${k}`).toBeUndefined(); expect(q.did, `clock ${k}`).toBe(true);
    }
  });
});
