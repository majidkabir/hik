import { describe, expect, it } from 'vitest';
import { watchSound } from '../src/app/hears';
import { createLoop } from '../src/app/loop';
import { createQuality, SHARP_KEY, sharpAtStart } from '../src/app/quality';
import { createGame } from '../src/core/game';
import { keep, KEY, load } from '../src/app/saves';
import { TEXT_KEYS, translate } from '../src/content/strings';
import { createProgress } from '../src/core/run';
import storyFile from '../docs/STORY.md?raw';
import { EVENING, FRESH, FRESH_IDS, GAG_ORDER, HARMLESS, SIZE, STEP } from '../src/core/tuning';

describe('text', () => {
  const story = storyFile.split('## 11. All text')[1]!.split('## 12. Scope')[0]!;
  it('is complete in all three languages, with the same gaps to fill in', () => {
    for (const key of TEXT_KEYS) {
      const [en, da, fa] = (['en', 'da', 'fa'] as const).map(lang => translate(lang, key));
      for (const text of [en, da, fa]) expect(text?.trim().length, key).toBeGreaterThan(0);
      for (const text of [da, fa]) expect(text!.match(/\{\w+\}/g), key).toEqual(en!.match(/\{\w+\}/g));
    }
  });
  it('is Persian in Persian: its own letters, digits and stops, and half spaces only where they join something', () => {
    for (const key of TEXT_KEYS) {
      const fa = translate('fa', key).replace(/\{\w+\}/g, '۷');
      expect(fa, key).toMatch(/^[آابپتثجچحخدذرزژسشصضطظعغفقکگلمنوهیئء۰-۹ \u200c.:،؟!]+$/); // no Arabic ي or ك, no Latin letters or digits, no vowel marks
      expect(fa, key).not.toMatch(/^[\u200c ]|[\u200c ]$| {2}|[^\u0621-\u06cc]\u200c|\u200c[^\u0621-\u06cc]|[ادذرزژوآ]\u200c| [.:،؟!]|[.:،؟!][^ ]/);
      expect(fa, key).not.toMatch(/(^| )(ن?می|بی|ها|های|هام|تر|ترین|خان) /); // held on to their word by a half space
    }
  });
  it('has at most two sentences in Persian, because no more than two are stood under each other', () => {
    const stops = (text: string): number => text.match(/\.(?= )/g)?.length ?? 0;
    for (const key of TEXT_KEYS) expect(stops(translate('fa', key)), key).toBeLessThanOrEqual(1); // sentences() in src/art/ground.ts stands two under each other
  });
  it('is not much longer in Persian than the longer of the other two', () => {
    for (const key of TEXT_KEYS) if (key !== 'a11yPlay') expect(translate('fa', key).replace(/\u200c/g, '').length, key).toBeLessThanOrEqual(Math.max(translate('en', key).length, translate('da', key).length) + 18);
  });
  it('is the text in the story, word for word, in English and Danish', () => {
    const rows = story.split('\n').filter(l => l.startsWith('| `')).map(l => l.split('|').slice(1, 4).map(c => c.trim()));
    expect(rows.length).toBeGreaterThan(85);
    let group = '';
    for (const line of story.split('\n')) {
      if (line.startsWith('**')) group = line.startsWith('**Notes') ? 'miss.' : line.startsWith('**Nearly') ? 'nearly.' : line.startsWith('**Phew') ? 'phew.' : line.startsWith('**Twice') ? 'twice.' : line.startsWith('**Excuses') ? 'fall.' : '';
      const [, keys, en, da] = line.split('|').map(c => c.trim());
      const names = [...(keys ?? '').matchAll(/`([^`]+)`/g)].map(m => group + m[1]);
      if (names.length === 1) expect([translate('en', names[0]!), translate('da', names[0]!)]).toEqual([en, da]);
    }
  });
  it('has two excuses for every thing, five more, a note for every gag at the door, and one for everything that nearly went wrong: 46, and two for each thing from further out that can stop him', () => {
    const excuses = TEXT_KEYS.filter(k => k.startsWith('fall.')), notes = TEXT_KEYS.filter(k => k.startsWith('miss.'));
    for (const id of Object.keys(SIZE)) expect(excuses.filter(k => k.startsWith(`fall.${id}.`))).toHaveLength((HARMLESS as string[]).includes(id) ? 0 : (FRESH as Record<string, { excuses?: number } | undefined>)[id]?.excuses ?? 2); // what never ends a walk needs no excuse; what has its words in further.*.ts has three
    expect(notes).toEqual(GAG_ORDER.map(id => `miss.${id}`)); expect(excuses.length + notes.length + TEXT_KEYS.filter(k => k.startsWith('nearly.')).length).toBe(46 + FRESH_IDS.reduce((n, id) => n + excuses.filter(k => k.startsWith(`fall.${id}.`)).length, 0));
  });
  it('only the jogger uses an exclamation mark', () => {
    for (const lang of ['en', 'da', 'fa'] as const) expect(TEXT_KEYS.filter(k => translate(lang, k).includes('!'))).toEqual(['joggerSays']);
  });
  it('fills in numbers', () => { expect(translate('da', 'score', { n: 212 })).toBe('212 m for langt'); expect(translate('fa', 'score', { n: 212 })).toBe('۲۱۲ متر زیادی'); expect(translate('fa', 'fromDoorM', { n: 1.5 })).toBe('۱٫۵ متر تا در'); });
});

describe('saves', () => {
  const store = (text?: string): Storage => { let v = text ?? null; return { getItem: () => v, setItem: (_: string, t: string) => { v = t; } } as unknown as Storage; };
  it('come back as they were', () => {
    const s = store(), save = { progress: { ...createProgress(), best: 212, closest: 11, chain: 4, lids: 31, walks: 9, nearly: ['waltz' as const], met: ['ducks' as const], missed: 4, excuses: ['bin.1', 'slipped'], notes: ['overRoof' as const], firstDone: true }, settings: { sound: false, music: false, vibration: true, calm: true, language: 'da' as const } };
    keep(save, s); expect(load(s)).toEqual(save);
  });
  it('start fresh when there is nothing, nonsense, or another version', () => {
    for (const text of [undefined, '{', 'null', '7', '[]', '{"version":99,"best":5}']) expect(load(store(text)).progress).toEqual(createProgress());
  });
  it('from before lids were counted open as before; whoever knew the way still knows it', () => {
    const old = (firstDone: boolean) => load(store(JSON.stringify({ version: 1, best: 212, missed: 4, excuses: [], notes: ['overRoof'], firstDone }))).progress;
    expect(old(true)).toEqual({ ...createProgress(), best: 212, missed: 4, notes: ['overRoof'], firstDone: true, walks: EVENING.from }); expect(old(false).walks).toBe(0);
  });
  it('drop what does not belong', () => {
    const { progress, settings } = load(store(JSON.stringify({ version: 1, best: -3, closest: 'x', missed: 2.7, excuses: ['bin.1', 'bin.1', 'nope', 4], notes: ['lace', 'x'], settings: { language: 'fr', calm: 1 } })));
    expect(progress).toEqual({ ...createProgress(), missed: 2, excuses: ['bin.1'], notes: ['lace'] });
    expect(settings).toEqual({ sound: true, music: true, vibration: true, calm: undefined, language: undefined });
  });
  it('names that every object has are not things to fall over', () => {
    expect(load(store(JSON.stringify({ version: 1, street: { falls: { by: 'constructor', n: 3 } } }))).progress.memory.falls).toBeUndefined();
  });
  it('a phone that refuses to store is no problem', () => {
    const broken = { getItem() { throw new Error('no'); }, setItem() { throw new Error('no'); } } as unknown as Storage;
    expect(() => keep(load(broken), broken)).not.toThrow();
  });
});

describe('the loop', () => {
  const run = (moments: number[]): number => { let n = 0; const loop = createLoop(() => n++); loop.start(0); for (const t of moments) loop.advance(t); return n; };
  it('makes the same steps at any frame rate', () => {
    const at = (hz: number): number => run(Array.from({ length: hz * 2 }, (_, i) => ((i + 1) * 1000) / hz));
    for (const hz of [30, 60, 90, 120, 144]) expect(at(hz)).toBeCloseTo(2 / STEP, -0.5);
  });
  it('does not catch up after a long gap, or go back in time', () => {
    expect(run([5000])).toBe(12); expect(run([50, 20, 50])).toBe(run([50]));
  });
  it('eases back after a pause', () => {
    let n = 0; const loop = createLoop(() => n++); loop.start(0); loop.resume(1000);
    for (let t = 1010; t <= 1600; t += 10) loop.advance(t);
    expect(n).toBeLessThan(0.75 * 0.6 / STEP); expect(n).toBeGreaterThan(20);
  });
});

describe('how often and how sharp', () => {
  /** `walk` ticks of a screen that comes every `tick` ms, with so many ms of work for each picture. Returns the gaps between pictures. */
  function show(q: ReturnType<typeof createQuality>, tick: (i: number) => number, work: number, ticks = 600, rest = false): number[] {
    const gaps: number[] = []; let last = 0;
    for (let i = 0; i < ticks; i++) { clock += tick(i); if (q.tick(clock, rest)) { if (last) gaps.push(clock - last); last = clock; q.worked(work); } }
    return gaps.slice(40);
  }
  let clock = 1000;
  const hz = (n: number) => (): number => 1000 / n;
  it.each([60, 90, 120, 144])('at %i Hz every picture is as long as the next, and it follows the screen if the work is light', rate => {
    const gaps = show(createQuality(), hz(rate), 2);
    for (const g of gaps) expect(g).toBeCloseTo(1000 / rate, 3);
  });
  it.each([[90, 8, 2], [120, 7, 2], [60, 13, 1]])('at %i Hz with %i ms of work it draws every tick number %i', (rate, work, n) => {
    for (const g of show(createQuality(), hz(rate), work)) expect(g).toBeCloseTo(n * 1000 / rate, 3);
  });
  it('Low Power Mode is slow but even, and blurs nothing', () => {
    const q = createQuality();
    for (let i = 0; i < 6; i++) { show(q, hz(30), 5); expect(q.judge()).toBe(false); }
    expect(q.sharpness).toBe(2.5);
    show(q, i => (i < 300 ? 1000 / 60 : 1000 / 30), 5); q.judge(); expect(q.sharpness).toBe(2.5);
  });
  it('too much work, or pictures that keep coming late, make it less sharp, and three good walks make it sharper again', () => {
    const q = createQuality();
    show(q, hz(60), 14); q.judge(); expect(q.sharpness).toBe(2);
    show(q, i => (i % 4 ? 1000 / 60 : 1000 / 30), 4); q.judge(); expect(q.sharpness).toBe(1.5);
    for (let i = 0; i < 3; i++) { show(q, hz(60), 3); q.judge(); }
    expect(q.sharpness).toBe(2);
  });
  it('a door can only make it less sharp, a whole good walk is needed to get sharper, and far too much is two steps', () => {
    const q = createQuality(1); expect(q.sharpness).toBe(2); expect(q.level).toBe(1);
    for (let i = 0; i < 5; i++) { show(q, hz(60), 3); expect(q.judge(true)).toBe(false); } expect(q.level).toBe(1);   // five light doors: nothing
    show(q, hz(60), 14); expect(q.judge(true)).toBe(true); expect(q.level).toBe(2);                                   // one heavy door
    const far = createQuality(); show(far, hz(60), 16); far.judge(true); expect(far.level).toBe(2);                   // 16 ms is more than 1.4 times too much
    const worst = createQuality(7); expect(worst.level).toBe(2); expect(createQuality(-3).level).toBe(0); expect(createQuality(NaN).level).toBe(0);
    const walk = createQuality(1); show(walk, hz(60), 3); walk.judge(true); show(walk, hz(60), 14); walk.judge(true); show(walk, hz(60), 3); walk.judge(); // a walk with a heavy stretch in it is not a good one
    for (let i = 0; i < 2; i++) { show(walk, hz(60), 3); walk.judge(); } expect(walk.level).toBe(2); show(walk, hz(60), 3); walk.judge(); expect(walk.level).toBe(1);
  });
  it('one picture in twenty that takes longer than a tick of an ordinary screen is too much, though the usual one is light', () => {
    const q = createQuality(); let clock2 = 5000, n = 0;
    for (let i = 0; i < 400; i++) { clock2 += 1000 / 60; if (q.tick(clock2, false)) q.worked(n++ % 12 === 0 ? 19 : 8); } // 8 % of them take 19 ms
    expect(q.judge(true)).toBe(true); expect(q.level).toBe(1);
  });
  it('a 60 Hz screen shows every second picture only when it is already as blurred as it gets', () => {
    for (const g of show(createQuality(1), hz(60), 13)) expect(g).toBeCloseTo(1000 / 60, 3);
    const q = createQuality(2); show(q, hz(60), 13); q.judge(true); for (const g of show(q, hz(60), 13)) expect(g).toBeCloseTo(2000 / 60, 3);
    const light = createQuality(2); show(light, hz(60), 5); light.judge(true); for (const g of show(light, hz(60), 5)) expect(g).toBeCloseTo(1000 / 60, 3);
  });
  it('begins where it ended last time, or a step down on a phone with few cores', () => {
    expect(sharpAtStart(null, 8)).toBe(0); expect(sharpAtStart(null, 4)).toBe(1); expect(sharpAtStart(null, 2)).toBe(1); expect(sharpAtStart(null, undefined)).toBe(0);
    expect(sharpAtStart('2', 8)).toBe(2); expect(sharpAtStart('0', 2)).toBe(0); expect(sharpAtStart('1', 8)).toBe(1);
    for (const bad of ['', '3', '-1', '1.5', 'x', '{"level":2}']) { expect(sharpAtStart(bad, 8)).toBe(0); expect(sharpAtStart(bad, 4)).toBe(1); }
    expect(SHARP_KEY).not.toBe(KEY); // of its own: the save is not touched
  });
  it('rests when nothing moves', () => { for (const g of show(createQuality(), hz(120), 2, 400, true)) expect(g).toBeCloseTo(4000 / 120, 3); });
  it.each([60, 90, 120, 144])('the street slides evenly at %i Hz', rate => {
    const game = createGame({ seed: 3, dist: 20 }), loop = createLoop(() => game.step()); loop.start(0);
    const at: [number, number][] = [];
    for (let i = 1; i < rate * 3; i++) { loop.advance((i * 1000) / rate); if (game.run.fallen) break; const v = game.view(loop.part); if (!game.run.visit && i > rate) at.push([v.camX, v.hik.x]); }
    for (const k of [0, 1] as const) for (let i = 2; i < at.length; i++) expect(Math.abs(at[i]![k] - 2 * at[i - 1]![k] + at[i - 2]![k])).toBeLessThan(0.002); // metres; 0.13 of a pixel
    expect(at.length).toBeGreaterThan(20);
  });
});

describe('whether the phone lets the game make a sound', () => {
  class Ctx { state = 'suspended'; heard: (() => void)[] = []; constructor(readonly hint?: unknown) {} addEventListener(_: string, f: () => void): void { this.heard.push(f); } go(state: string): void { this.state = state; for (const f of this.heard) f(); } }
  it('says so when there is nothing to make it with, when the making fails, when it never starts and when it has been closed, and at no other time', () => {
    expect(watchSound({}, () => {}).silent()).toBe(true);                                              // no AudioContext at all
    let clock = 0, told = 0; const timers: (() => void)[] = [], g: { AudioContext: unknown } = { AudioContext: Ctx }, h = watchSound(g, () => { told++; }, () => clock, f => timers.push(f));
    expect(h.silent()).toBe(false);                                                                    // nobody has asked yet: the switch says what was chosen
    const made = new (g.AudioContext as typeof Ctx)({ latencyHint: 'interactive' }); expect(made).toBeInstanceOf(Ctx); expect(made.hint).toEqual({ latencyHint: 'interactive' });
    expect(h.silent()).toBe(false); clock = 2000; expect(h.silent()).toBe(true);                       // asked, and it never ran: refused
    made.go('running'); expect(h.silent()).toBe(false); expect(told).toBe(1);
    made.go('suspended'); clock = 9000; expect(h.silent()).toBe(false);                                // a pause of our own, or a telephone call
    made.go('closed'); expect(h.silent()).toBe(true); expect(timers).toHaveLength(1);
    const again = new (g.AudioContext as typeof Ctx)(); again.go('running'); expect(h.silent()).toBe(false); // a new one counts, the closed one no longer
    const bad: { AudioContext: unknown } = { AudioContext: class { constructor() { throw new Error('no'); } } }, b = watchSound(bad, () => { told++; });
    expect(() => new (bad.AudioContext as typeof Ctx)()).toThrow('no'); expect(b.silent()).toBe(true);
  });
});
