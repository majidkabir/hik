// Section 7, "Where he sat down last time": chalk from his own earlier walks, the event when he walks over it, and what is said about it after a fall.
import { describe, expect, it } from 'vitest';
import type { GameAudio, PavementText } from '../src/contract';
import { createLoop } from '../src/app/loop';
import { keep, load } from '../src/app/saves';
import { createSession, SITTING } from '../src/app/session';
import { TEXT_KEYS, translate } from '../src/content/strings';
import { createBot, PRACTISED } from '../src/core/bot';
import { chalkFor, comparison } from '../src/core/chalk';
import { createGame, type Game, type GameOptions } from '../src/core/game';
import { createProgress, type Progress, type Run } from '../src/core/run';
import { CHALK, EVENING, ROW, STEP } from '../src/core/tuning';
import { clear, emptyStreet, metAll, pass, put, until } from './play';

/** Somebody who knows the way, with a record. */
const knows = (more: Partial<Progress> = {}): Progress => ({ ...metAll(), firstDone: true, walks: EVENING.from, lids: ROW.lids, best: 900, ...more });
const chalk = (g: Game): PavementText[] => g.view().texts.filter(t => t.style === 'last' || t.style === 'sitting');
/** He walks on an empty street until `at`, and there a bin is in his way. */
function fallAt(g: Game, at: number): void {
  until(g, () => { clear(g); return g.run.body.x >= at - 0.4 && !g.run.body.flying; }, 400);
  put(g, 'bin', g.run.body.x + 0.3);
  until(g, () => g.over);
}
const said = (g: Game): [string, number | undefined][] => g.view().texts.filter(t => t.style === 'score' && t.key !== 'score' && t.key !== 'homeWas').map(t => [t.key, t.vars?.n as number | undefined]);
const again = (g: Game): void => { g.restart(); until(g, () => !g.run.body.flying); clear(g); g.drainEvents(); g.drainLines(); };

describe('what is drawn', () => {
  it('his outline where the last walk ended, and a line for the furthest of this sitting', () => {
    const g = emptyStreet(0, { save: knows({ last: 60 }), sitting: 140 });
    expect(chalk(g).map(t => [t.style, t.key, t.x, t.both])).toEqual([['last', 'lastLine', 60, undefined], ['sitting', 'sittingLine', 140, undefined]]);
    expect(g.view().texts.find(t => t.style === 'record')?.x).toBe(900); // the record line is as it was
  });
  it('none within 5 m of one that counts for more: the record first, then the outline, then the line of this sitting', () => {
    const drawn = (best: number, last: number, sitting: number): string => chalkFor(best, last, sitting, 0).map(l => `${l.style} ${l.x}${l.both ? ' both' : ''}`).join(', ');
    expect(CHALK.apart).toBe(5);
    expect(drawn(900, 60, 140)).toBe('last 60, sitting 140');
    expect(drawn(900, 140, 140)).toBe('last 140 both');   // the last walk was the best of this sitting: one outline stands for both
    expect(drawn(900, 137, 140)).toBe('last 137');        // too close together: the outline
    expect(drawn(900, 135, 140)).toBe('last 135, sitting 140');
    expect(drawn(900, 896, 900)).toBe('');                // the last walk was the record, or nearly: the record line has it to itself
    expect(drawn(900, 60, 897)).toBe('last 60');
    expect(drawn(900, 895, 895)).toBe('last 895 both');
    expect(drawn(900, 0, 0)).toBe(''); expect(drawn(0, 0, 0)).toBe('');
    expect(drawn(900, CHALK.from, 0)).toBe(''); expect(drawn(900, CHALK.from + 1, 0)).toBe('last 17'); // not where the evening is still being written
    expect(drawn(20, 20, 20)).toBe(''); expect(drawn(30, 30, 30)).toBe(''); // a record of 30 m has its line, as it always had
    expect(chalkFor(900, 60, 140, 50).map(l => l.style)).toEqual(['sitting']); expect(chalkFor(900, 67, 140, 50).map(l => l.style)).toEqual(['last', 'sitting']); // a walk that begins further on
  });
  it('after a walk, the next one has both: where that one ended, and the best since the game was opened', () => {
    const g = emptyStreet(0, { save: knows() });
    expect(chalk(g)).toEqual([]);
    fallAt(g, 120); const first = Math.floor(g.run.body.x);
    expect(g.progress.last).toBe(first);
    again(g); expect(chalk(g).map(t => [t.style, t.x, t.both])).toEqual([['last', first, true]]);
    fallAt(g, 50); const second = Math.floor(g.run.body.x);
    again(g); expect(chalk(g).map(t => [t.style, t.x, t.both])).toEqual([['last', second, undefined], ['sitting', first, undefined]]);
    g.newSitting(); fallAt(g, 30); again(g); // a long time away: the line of the sitting starts again
    expect(chalk(g).map(t => [t.style, t.x, t.both])).toEqual([['last', Math.floor(g.progress.last!), true]]);
  });
  it('when the game has just been opened the first 25 m are for the measurement and the evening; in a go after that, the first 16', () => {
    const g = createGame({ seed: 3, save: knows({ last: 20 }), sitting: 24 });
    expect(chalk(g)).toEqual([]); expect(g.run.lastWas).toBe(20); // it is not drawn, and it is still true: a fall will be told against it
    const far = createGame({ seed: 3, save: knows({ last: 26 }), sitting: 40 }); expect(chalk(far).map(t => t.x)).toEqual([26, 40]);
    const go = emptyStreet(0, { save: knows({ last: 20 }), sitting: 30 }); expect(chalk(go).map(t => t.x)).toEqual([20, 30]);
  });
  it('somebody new has none, and nothing is said about it: the pencil thumb has the pavement to itself', () => {
    const save = { ...createProgress(), best: 200, last: 40 }, g = createGame({ seed: 3, save, firstRun: true, sitting: 90 });
    expect(g.run.first).toBe(true); expect(chalk(g)).toEqual([]); expect(g.run.lastWas + g.run.sittingWas).toBe(0);
    g.press(); pass(g, 0.5); g.release(); // he has held one in: from now on mistakes count, and two are free
    until(g, () => { clear(g); return g.run.body.x > 30 && !g.run.body.flying; });
    until(g, () => { if (!g.run.live.length && !g.run.fallen) put(g, 'bin', g.run.body.x + 0.3); return g.over; });
    expect(Math.floor(g.run.body.x)).toBeGreaterThan(30); expect(said(g)).toEqual([]);
    again(g); expect(g.run.first).toBe(true); expect(chalk(g)).toEqual([]);
    expect(g.view().texts.some(t => t.style === 'record')).toBe(true); // the record line is there for him as it always was
  });
});

describe('walking over it', () => {
  it('is an event, once, and from then on the chalk says for how long', () => {
    const g = emptyStreet(0, { save: knows({ last: 30 }), sitting: 48 });
    until(g, () => g.run.body.x > 29.5); clear(g);
    expect(g.drainLines()).toEqual([]); expect(chalk(g).map(t => t.passed)).toEqual([undefined, undefined]);
    until(g, () => g.run.body.x > 30);
    expect(g.drainLines()).toEqual([{ type: 'line', id: 'last', n: 30, both: undefined }]);
    expect(chalk(g)[0]!.passed).toBeLessThan(2 * STEP);
    pass(g, 0.5); expect(chalk(g)[0]!.passed).toBeCloseTo(0.5, 1); expect(g.drainLines()).toEqual([]);
    const events = until(g, () => { clear(g); return g.run.body.x > 48; });
    expect(g.drainLines()).toEqual([{ type: 'line', id: 'sitting', n: 48, both: undefined }]);
    expect(events.filter(e => e.type === 'line')).toEqual([{ type: 'line', id: 'sitting', n: 48, both: undefined }]); // and with the others, since 1.3: the sound answers it
  });
  it('says so when the outline is also the best of this sitting', () => {
    const g = emptyStreet(0, { save: knows({ last: 30 }), sitting: 30 });
    until(g, () => g.run.body.x > 30);
    expect(g.drainLines()).toEqual([{ type: 'line', id: 'last', n: 30, both: true }]);
  });
  it('the record line gets its seconds too, and its own event as before', () => {
    const g = emptyStreet(0, { save: knows({ best: 30 }) });
    const events = until(g, () => g.run.body.x > 30.1);
    expect(events.filter(e => e.type === 'record')).toHaveLength(1); expect(g.drainLines()).toEqual([]);
    expect(g.view().texts.find(t => t.style === 'record')!.passed).toBeLessThan(0.1);
  });
  it('a walk that nobody walks says nothing', () => {
    const g = createGame({ seed: 3, save: knows({ last: 30 }) }); // the game is opened, and nobody touches
    until(g, () => { clear(g); return g.run.body.x > 32; }, 60);
    expect(g.run.touched).toBe(false);
    expect(g.drainLines()).toEqual([]); expect(chalk(g).map(t => t.passed)).toEqual([undefined]);
  });
});

describe('after a fall, one sentence about how far', () => {
  const run = (lastWas: number, sittingWas: number, bestWas = 900): Run => ({ lastWas, sittingWas, bestWas }) as Run;
  it('about the nearer of the two, if it is nearer than the record', () => {
    expect(comparison(run(60, 140), 51)).toEqual({ key: 'lastShort', vars: { n: 9 } });
    expect(comparison(run(60, 140), 63)).toEqual({ key: 'lastPast', vars: { n: 3 } });
    expect(comparison(run(60, 140), 60)).toEqual({ key: 'lastSame', vars: { n: 0 } });
    expect(comparison(run(60, 140), 131)).toEqual({ key: 'sittingShort', vars: { n: 9 } });
    expect(comparison(run(60, 140), 143)).toEqual({ key: 'sittingPast', vars: { n: 3 } });
    expect(comparison(run(60, 140), 140)).toEqual({ key: 'sittingSame', vars: { n: 0 } });
    expect(comparison(run(60, 140), 100)).toEqual({ key: 'sittingShort', vars: { n: 40 } }); // as near to both: the one that is still ahead
    expect(comparison(run(140, 140), 143)).toEqual({ key: 'lastPast', vars: { n: 3 } });     // the same walk was both: last time
    expect(comparison(run(60, 0), 500)).toBeUndefined();   // nearer to the record than to anything of his own
    expect(comparison(run(900, 900), 880)).toBeUndefined(); // the last walk was the record: "Best" says it
    expect(comparison(run(0, 0), 51)).toBeUndefined(); expect(comparison(run(0, 0, 0), 51)).toBeUndefined();
  });
  it('is written where "Best" would stand, and never beside it', () => {
    const g = emptyStreet(0, { save: knows({ last: 60 }), sitting: 140 });
    fallAt(g, 52); const n = Math.floor(g.run.body.x);
    expect(said(g)).toEqual([['lastShort', 60 - n]]);
    again(g); fallAt(g, n + 3.3); // 3 m past where he has just sat down
    expect(said(g)).toEqual([['lastPast', Math.floor(g.run.body.x) - n]]);
  });
  it('the record is still the record: near it, "Best"; past it, "Further than ever"', () => {
    const near = emptyStreet(0, { save: knows({ best: 60, last: 20 }) }); fallAt(near, 52); expect(said(near)).toEqual([['best', 60]]);
    const past = emptyStreet(0, { save: knows({ best: 40, last: 20 }) }); fallAt(past, 52); expect(said(past)).toEqual([['newBest', undefined]]);
  });
  it('has words in all three languages, with the metres in their own digits', () => {
    for (const key of ['lastLine', 'sittingLine', 'lastShort', 'lastPast', 'lastSame', 'sittingShort', 'sittingPast', 'sittingSame']) expect(TEXT_KEYS).toContain(key);
    expect(translate('en', 'lastShort', { n: 9 })).toBe('9 m short of last time'); expect(translate('en', 'lastPast', { n: 3 })).toBe('3 m past last time');
    expect(translate('da', 'lastShort', { n: 9 })).toBe('9 m kortere end sidst'); expect(translate('fa', 'lastPast', { n: 3 })).toMatch(/^۳ متر جلوتر/);
  });
});

describe('the street does not know', () => {
  const options = (more: Partial<GameOptions> = {}): GameOptions => ({ seed: 808, dist: 0, later: true, rows: true, ...more });
  it('the same seed gives the same street with and without the chalk', () => {
    const plain = createGame(options({ save: knows() })), chalked = createGame(options({ save: knows({ last: 120 }), sitting: 260 }));
    expect(chalk(plain)).toEqual([]); expect(chalk(chalked).map(t => t.x)).toEqual([120, 260]);
    for (let x = 0; x < 1500; x += 40) {
      const a = plain.run.street.at(x), b = chalked.run.street.at(x);
      expect(b.things).toEqual(a.things); expect(b.treats).toEqual(a.treats); expect(b.zones).toEqual(a.zones); expect([b.from, b.door, b.place, b.night]).toEqual([a.from, a.door, a.place, a.night]);
    }
  });
  it('and the same walk, step for step, to the same fall', () => {
    const walk = (g: Game): { steps: number; trail: number[]; by?: string; events: string[]; lines: number } => {
      const bot = createBot(g, PRACTISED, 11), trail: number[] = [], events: string[] = []; let steps = 0, lines = 0;
      while (!g.run.fallen && g.run.body.x < 420) { bot.play(); g.step(); steps++; if (steps % 30 === 0) trail.push(g.run.body.x, g.run.body.y); for (const e of g.drainEvents()) if (e.type !== 'line') events.push(e.type); lines += g.drainLines().length; g.view(); }
      return { steps, trail, by: g.run.fallen?.by, events, lines };
    };
    const a = walk(createGame(options({ save: knows() }))), b = walk(createGame(options({ save: knows({ last: 120 }), sitting: 260 })));
    expect(a.steps).toBeGreaterThan(40 / STEP); // a real walk
    expect({ ...b, lines: 0 }).toEqual(a); expect(a.lines).toBe(0); // everything but the chalk itself, which is an event of its own
    expect(b.lines).toBe(b.trail.at(-2)! > 260 ? 2 : b.trail.at(-2)! > 120 ? 1 : 0);
  });
});

describe('the save', () => {
  const store = (text?: string): Storage => { let v = text ?? null; return { getItem: () => v, setItem: (_: string, t: string) => { v = t; } } as unknown as Storage; };
  const loaded = (raw: object): Progress => load(store(JSON.stringify({ version: 1, firstDone: true, ...raw }))).progress;
  it('keeps where the last walk ended', () => {
    const s = store(), save = { progress: knows({ last: 212 }), settings: { sound: true, music: true, vibration: true, calm: undefined, language: undefined } };
    keep(save, s); expect(load(s).progress.last).toBe(212);
  });
  it('an old save has none, and a broken one is ignored', () => {
    expect(loaded({ best: 212 }).last).toBeUndefined(); expect('last' in loaded({ best: 212 })).toBe(false);
    for (const last of ['40', -3, 0, null, NaN, [40], { n: 40 }, 213, 1e99]) expect(loaded({ best: 212, last }).last, JSON.stringify(last)).toBeUndefined(); // further than the record: not his
    expect(loaded({ best: 212, last: 40.7 }).last).toBe(40); expect(loaded({ best: 212, last: 212 }).last).toBe(212);
    expect(chalk(emptyStreet(0, { save: loaded({ best: 212, walks: 9 }) }))).toEqual([]);
  });
  it('closing the game in the middle of a walk keeps where he was; if the walk goes on, the fall says where it ended', () => {
    const g = emptyStreet(0, { save: knows({ last: 60 }) });
    until(g, () => g.run.body.x > 25); g.bank(); expect(g.progress.last).toBe(25);
    expect(chalk(g).map(t => t.x)).toEqual([60]); // this walk still has the chalk that it began with
    fallAt(g, 44); expect(g.progress.last).toBe(Math.floor(g.run.body.x)); expect(said(g)[0]![0]).toBe('lastShort');
  });
});

describe('a sitting', () => {
  it('is over when the game has been away for half an hour, by the clock on the wall', () => {
    const game = emptyStreet(0, { save: knows() }), audio = { unlock() {}, setOn() {}, suspend() {}, resume() {}, events() {}, frame() {} } satisfies GameAudio;
    const loop = createLoop(() => game.step()); loop.start(0);
    const session = createSession({ game, audio, loop, screens: { show() {}, back() {}, top() {}, tell() {}, open: false, deep: false, pausing: false }, feel() {}, keep() {}, between() {}, words: () => '' });
    fallAt(game, 40); again(game); expect(game.run.sittingWas).toBeGreaterThan(30);
    session.away(0, 1000); session.away(5, 1005); session.here(10, 1000 + SITTING); // exactly as long: still the same sitting
    fallAt(game, 20); again(game); expect(game.run.sittingWas).toBeGreaterThan(30);
    session.away(0, 5000); session.here(10, 5001 + SITTING); session.here(11, 5002 + SITTING);
    fallAt(game, 20); again(game); expect(game.run.sittingWas).toBeLessThan(30); expect(game.run.sittingWas).toBeGreaterThan(14);
  });
});
