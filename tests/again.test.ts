// Section 8, "the excuse rides along", and section 9, "the thumb comes back": two helps for a thumb that is not good at this yet. Neither changes the street or the walk.
// And section 9, "the second visit knows him": his record on the same slip when the game is opened; and a save with a number that nobody could have counted.
import { describe, expect, it } from 'vitest';
import type { ObstacleId } from '../src/contract';
import { keep, load } from '../src/app/saves';
import { TEXT_KEYS, translate } from '../src/content/strings';
import { createBot, CLUMSY } from '../src/core/bot';
import { readingTime } from '../src/core/ending';
import { createGame, type Game, type GameOptions } from '../src/core/game';
import { createProgress, type Progress } from '../src/core/run';
import { spotAt, walkSpeed } from '../src/core/physics';
import { sizeOf } from '../src/core/sizes';
import { EVENING, FALL, FRESH, HELP, KINDER, ROW, SIZE, SLIP, STEP } from '../src/core/tuning';
import { clear, emptyStreet, metAll, pass, put, until } from './play';

const knows = (more: Partial<Progress> = {}): Progress => ({ ...metAll(), firstDone: true, walks: EVENING.from, lids: ROW.lids, ...more });
/** He walks into a bin, and the walk is over. */
function fallOver(g: Game, id: ObstacleId = 'bin'): void {
  until(g, () => !g.run.body.flying);
  put(g, id, g.run.body.x + 1);
  until(g, () => !!g.run.fallen);
}
/** The next walk, on a street with nothing on it. */
function again(g: Game): void { until(g, () => g.over); g.restart(); clear(g); g.drainEvents(); }
/** Everything that the rules know about a walk at this moment. The slip and the thumb are only in the picture. */
function state(g: Game): string {
  const { run } = g, b = run.body;
  return JSON.stringify([run.t, run.seed, b, run.live.map(q => [q.key, q.id, q.x, q.y, q.act, q.passed, q.harmless, q.away, q.caught]), run.snacks.map(q => [q.key, q.x, q.taken]), run.texts.map(t => [t.key, t.x, t.t]), run.fallen, run.mercy, run.hats, run.chain, run.sandwich, run.place, !!run.visit]);
}

describe('the excuse rides along', () => {
  const letters = (n: number) => (): number => n;
  /** He falls, and a finger comes down `after` seconds later, and goes up again. The picture of every step of the next walk. */
  function nextWalk(after: number, options: Partial<GameOptions> = {}, id: ObstacleId = 'bin'): { g: Game; excuse: string; slips: NonNullable<ReturnType<Game['view']>['slip']>[] } {
    const g = emptyStreet(2, options);
    fallOver(g, id);
    const excuse = g.view().texts.find(t => t.style === 'excuse' && t.key.startsWith('fall.'))!.key, fell = g.run;
    pass(g, after - g.run.fallen!.t); g.press(); pass(g, 0.05); g.release();
    until(g, () => g.run !== fell); clear(g);
    const slips: NonNullable<ReturnType<Game['view']>['slip']>[] = [];
    pass(g, 4, () => { const { slip } = g.view(); if (slip) slips.push(slip); });
    return { g, excuse, slips };
  }
  it('a touch right after the fall begins the next walk at half a second, and takes the excuse along', () => {
    const { g, excuse, slips } = nextWalk(0.1, { letters: letters(18) });
    expect(excuse).toMatch(/^fall\.bin\.[12]$/);
    expect(slips.length * STEP).toBeGreaterThan(1.8 + SLIP.goes - 2 * STEP); // 18 letters: at least the shortest stay, and then it blows away
    expect(new Set(slips.map(s => s.key))).toEqual(new Set([excuse]));
    expect(slips[0]!.t).toBeLessThan(0.02); expect(slips.at(-1)!.t).toBeLessThan(slips[0]!.stays + SLIP.goes);
    expect(slips.every((s, i) => i === 0 || s.t > slips[i - 1]!.t)).toBe(true); // one slip, from the beginning, without a gap
    expect(g.view().slip).toBeUndefined(); expect(g.run.fallen).toBeUndefined();
  });
  it('it stays for as long as reading takes, between 1.8 and 2.4 s', () => {
    expect(nextWalk(0.1, { letters: letters(10) }).slips[0]!.stays).toBe(1.8);
    expect(nextWalk(0.1, { letters: letters(30) }).slips[0]!.stays).toBeCloseTo(0.5 + 30 / 18, 5);
    expect(nextWalk(0.1, { letters: letters(55) }).slips[0]!.stays).toBe(2.4);
    expect(nextWalk(0.1).slips[0]!.stays).toBeCloseTo(readingTime(SLIP.plain), 5); // nobody said how long the sentence is
  });
  it('an excuse that could be read stays where it was', () => {
    expect(nextWalk(3, { letters: letters(55) }).slips).toEqual([]); // the longest sentence there is
    expect(nextWalk(3).slips).toEqual([]);
    expect(readingTime(18)).toBe(1.5); // "That was the plan." Half a second to find it, 18 letters a second
    expect(nextWalk(1.4, { letters: letters(18) }).slips.length).toBeGreaterThan(0);
    expect(nextWalk(1.6, { letters: letters(18) }).slips).toEqual([]);
    expect(nextWalk(1.6, { letters: letters(40) }).slips.length).toBeGreaterThan(0); // the same touch, a longer sentence
  });
  it('over nothing he writes when he has landed, and the time counts from there', () => {
    const { excuse, slips } = nextWalk(2, { letters: letters(18) }, 'undrawn'); // written at 0.8 s, so it has been there for 1.2 s, and it takes 1.5
    expect(excuse).toMatch(/^fall\.undrawn\./); expect(slips.length).toBeGreaterThan(0);
    expect(nextWalk(2.5, { letters: letters(18) }, 'undrawn').slips).toEqual([]);
  });
  it('every excuse in every language takes between 1.2 and 2.8 s, so after 3 s none comes along', () => {
    const keys = TEXT_KEYS.filter(k => k.startsWith('fall.')); expect(keys.length).toBeGreaterThan(25);
    for (const lang of ['en', 'da', 'fa'] as const) for (const key of keys) {
      const n = [...translate(lang, key)].length, need = readingTime(n);
      expect(n, key).toBeGreaterThan(8); expect(need, key).toBeGreaterThanOrEqual(SLIP.least); expect(need, key).toBeLessThanOrEqual(SLIP.most);
    }
    expect(SLIP.most).toBeLessThan(3); expect(FALL.lock).toBeLessThan(SLIP.least); // the quick restart always takes it along
  });
  it('a new fall has an excuse of its own', () => {
    const { g } = nextWalk(0.1, { letters: letters(40) }), fresh = emptyStreet(2, { letters: letters(40) });
    fallOver(fresh); pass(fresh, 0.1); fresh.press(); fresh.release(); const fell = fresh.run; until(fresh, () => fresh.run !== fell); clear(fresh);
    pass(fresh, 0.8); expect(fresh.view().slip).toBeDefined();
    put(fresh, 'bin', fresh.run.body.x + 0.4); until(fresh, () => !!fresh.run.fallen);
    expect(fresh.view().slip).toBeUndefined(); expect(g.run.fallen).toBeUndefined();
  });
  it('the street and the walk are the same with and without: same seed, same steps', () => {
    const walk = (n: number): string[] => { // touched 1.6 s after the fall: a long sentence comes along, a short one has been read
      const g = createGame({ seed: 11, save: knows(), letters: letters(n) }), states: string[] = [];
      g.press(); g.release(); until(g, () => !g.run.visit && !g.run.body.flying, 60);
      put(g, 'bin', g.run.body.x + 1); until(g, () => !!g.run.fallen);
      pass(g, 1.6 - g.run.fallen!.t); g.press(); g.release();
      const bot = createBot(g, CLUMSY, 3);
      expect(!!g.run.slip).toBe(n > 20);
      for (let i = 0; i < 20 / STEP && !g.run.fallen; i++) { bot.play(); g.step(); states.push(state(g) + JSON.stringify(g.drainEvents())); }
      return states;
    };
    const withSlip = walk(40), without = walk(18);
    expect(withSlip.length).toBeGreaterThan(5 / STEP);
    expect(withSlip).toEqual(without);
  });
});

describe('the thumb comes back', () => {
  /** The same thing has just ended two short walks: the game at the beginning of the third, on a street with nothing on it, when the name of the place has been read. */
  function stuckOn(id: ObstacleId, twice = { by: id, n: 2 }): Game {
    const g = emptyStreet(2, { save: knows({ memory: { ...createProgress().memory, falls: twice, stuck: twice } }) });
    pass(g, 2.5); clear(g);
    return g;
  }
  /** Does what the thumb says, exactly: down where it stands, up where the arrow is. */
  function obey(g: Game, until_: () => boolean, longest = 20): { shown: boolean; pressed: number; released: number } {
    const told = { shown: false, pressed: NaN, released: NaN }; let down = false, done = false;
    for (let i = 0; i < longest / STEP && !until_() && !g.run.fallen; i++) {
      const { thumb, hik } = g.view();
      if (thumb) {
        told.shown = true;
        if (!down && !done && hik.x >= thumb.x) { g.press(); down = true; told.pressed = hik.x; }
        if (down && hik.x >= thumb.xEnd) { g.release(); down = false; done = true; told.released = hik.x; }
      }
      g.step(); g.drainEvents();
    }
    return told;
  }
  it('two short walks ended by a bin: the thumb is there before the first bin of the next walk, and gone when he is over it', () => {
    const g = emptyStreet(2, { save: knows() });
    fallOver(g); expect(g.progress.memory.stuck).toEqual({ by: 'bin', n: 1 }); again(g); expect(g.run.help).toBeUndefined();
    fallOver(g); again(g); pass(g, 2.5);
    expect(g.progress.memory.stuck).toEqual({ by: 'bin', n: 2 }); expect(g.progress.memory.falls).toEqual({ by: 'bin', n: 2 });
    expect(g.view().thumb).toBeUndefined(); // nothing in sight
    const from = g.run.body.x, bin = put(g, 'bin', from + 14), second = put(g, 'bin', from + 30);
    until(g, () => !!g.view().thumb);
    const { thumb, hik } = g.view();
    expect((bin.x - hik.x) / hik.speed).toBeLessThanOrEqual(HELP.ahead); expect((bin.x - hik.x) / hik.speed).toBeGreaterThan(HELP.ahead - 0.1); // three seconds before he is there: as soon as the pencil thinks about it
    expect(thumb!.x).toBeGreaterThan(hik.x); expect(thumb!.xEnd).toBeGreaterThan(thumb!.x); expect(thumb!.xEnd).toBeLessThan(bin.x); expect(thumb!.down).toBe(false);
    const hold = (thumb!.xEnd - thumb!.x) / hik.speed; expect(hold).toBeGreaterThan(0.5); expect(hold).toBeLessThan(1.1); // for as long as to hold: a bin needs more than half a second
    const told = obey(g, () => bin.passed);
    expect(bin.passed).toBe(true); expect(g.run.fallen).toBeUndefined(); expect(told.pressed).toBeCloseTo(thumb!.x, 1); expect(told.released).toBeCloseTo(thumb!.xEnd, 1);
    expect(g.view().thumb).toBeUndefined(); expect(g.progress.memory.stuck).toBeUndefined(); // over it: gone, and the count begins again
    until(g, () => g.run.body.x > second.x - 3); expect(g.view().thumb).toBeUndefined(); // not more than once a walk
    until(g, () => !!g.run.fallen); expect(g.run.fallen!.by).toBe('bin');
    expect(g.progress.memory.stuck).toEqual({ by: 'bin', n: 1 }); expect(g.progress.memory.falls).toEqual({ by: 'bin', n: 3 }); // what the street goes by is as it was
    again(g); put(g, 'bin', g.run.body.x + 14);
    pass(g, 3, () => expect(g.view().thumb).toBeUndefined()); // after a clean pass it does not come back
  });
  it('the thumb is down while he is between the two, and it is the old drawing: no word', () => {
    const g = stuckOn('bin'), bin = put(g, 'bin', g.run.body.x + 14), keys = new Set<string>(); let downs = 0, ups = 0;
    until(g, () => !!g.view().thumb);
    obey(g, () => { const v = g.view(); for (const t of v.texts) keys.add(t.key); if (v.thumb?.down && v.hik.holding) downs++; else if (v.thumb) ups++; return bin.passed; });
    expect(downs).toBeGreaterThan(0.5 / STEP); expect(ups).toBeGreaterThan(0.5 / STEP); // seen coming for more than half a second, and held for more than half a second
    expect([...keys].filter(k => !/^(place|tonight|recordLine|lastLine|sittingLine)/.test(k))).toEqual([]);
  });
  it('if he falls over it all the same, it is there again next time; a third time, and the street has its cushion too', () => {
    const g = stuckOn('bin'), bin = put(g, 'bin', g.run.body.x + 14);
    until(g, () => !!g.view().thumb); until(g, () => !!g.run.fallen); // he does not listen
    expect(bin.passed).toBe(false); expect(g.view().thumb).toBeUndefined(); expect(g.progress.memory.stuck).toEqual({ by: 'bin', n: 3 });
    again(g); expect(g.view().remembers?.cushion).toBe('bin');
    put(g, 'bin', g.run.body.x + 14); until(g, () => !!g.view().thumb);
  });
  it('only for somebody whose walks are short: 100 m, and two of them running', () => {
    const far = (g: Game): void => { until(g, () => { clear(g); return g.run.body.x - g.run.from > HELP.short && !g.run.body.flying; }, 60); put(g, 'bin', g.run.body.x + 1); until(g, () => !!g.run.fallen); };
    const g = emptyStreet(2, { save: knows() });
    far(g); again(g); far(g); again(g); // two long walks that a bin ended
    expect(g.progress.memory.falls).toEqual({ by: 'bin', n: 2 }); expect(g.progress.memory.stuck).toBeUndefined(); expect(g.run.help).toBeUndefined();
    fallOver(g); expect(g.progress.memory.stuck).toEqual({ by: 'bin', n: 1 }); again(g); expect(g.run.help).toBeUndefined(); // one short one is not two
    far(g); expect(g.progress.memory.stuck).toBeUndefined(); again(g); // a long one between: he is not stuck
    fallOver(g); again(g); fallOver(g, 'lamp'); again(g); expect(g.progress.memory.stuck).toEqual({ by: 'lamp', n: 1 }); expect(g.run.help).toBeUndefined(); // something else between
    fallOver(g, 'lamp'); again(g); expect(g.run.help).toEqual({ id: 'lamp' }); expect(HELP.short).toBe(100); expect(KINDER.twice).toBe(2);
  });
  it('whatever it is, somebody who does what the thumb says gets past it, whenever his own hic is due', () => { // not the pedestrian light: this is 15 m from home, where he is too slow for any hop over its bonnet, and it never stands before 930 m. Its way is in tests/further-b.test.ts. Nor the boom, at that pace he is under it for longer than anybody can hold (tests/far-c.test.ts), nor the geese, who walk his way, nor the bucket, which has time to come back: at that pace he is at them for too long, and they never stand before 1590 m (tests/further-d.test.ts)
    const kinds = (Object.keys(SIZE) as ObstacleId[]).filter(id => id !== 'kerb' && id !== 'crossing' && id !== 'boom' && id !== 'geese' && id !== 'bucket' && (FRESH[id]?.from ?? 0) < 2000 /* nor what stands beyond 2000 m: tests/far-e.test.ts walks it there */), shown: Record<string, number> = {};
    for (const id of kinds) for (const head of [0, 0.5, 1, 1.5, 2]) {
      const g = stuckOn(id); until(g, () => !g.run.body.flying); g.run.body.clock = head; // his own hic comes at another moment each time
      const q = put(g, id, g.run.body.x + 13); Object.assign(q, sizeOf(id, spotAt(q.x), walkSpeed(q.x))); // as the street would have it: the ducks bring two of the children to somebody this slow
      const told = obey(g, () => q.passed);
      expect(g.run.fallen, `${id}, ${head}`).toBeUndefined(); expect(q.passed, `${id}, ${head}`).toBe(true);
      expect(g.progress.memory.stuck, `${id}, ${head}`).toBeUndefined(); expect(g.view().thumb).toBeUndefined();
      shown[id] = (shown[id] ?? 0) + (told.shown ? 1 : 0);
    }
    for (const id of ['bin', 'lamp', 'barrier', 'crossout', 'ducks', 'jogger'] as const) expect(shown[id], id).toBe(5); // these always need a touch
    expect(shown.undrawn).toBeGreaterThan(2); // over a hole his own hic can take him, if it comes at the edge
    expect(shown.washing).toBe(0); // under the washing he walks by himself: no thumb, and being past it counts all the same
    expect(shown.hammock).toBeGreaterThan(0); expect(shown.hammock).toBeLessThan(5); // under Preben only when his own hic would come there
  });
  it('where his own hic would come under Preben, the thumb lets it out in good time before him', () => {
    const g = stuckOn('hammock'); until(g, () => !g.run.body.flying);
    const b = g.run.body, bed = put(g, 'hammock', b.x + 8);
    b.clock = 0; // due in 2.6 s: right under him
    until(g, () => !!g.view().thumb); const { thumb } = g.view();
    expect(thumb!.xEnd).toBeLessThan(bed.x - 1); expect(thumb!.xEnd - thumb!.x).toBeLessThan(1); // a short one, and it is down again before the hammock
    obey(g, () => bed.passed); expect(g.run.fallen).toBeUndefined(); expect(bed.passed).toBe(true); expect(g.progress.memory.stuck).toBeUndefined();
    const left = stuckOn('hammock'); until(left, () => !left.run.body.flying); left.run.body.clock = 0; put(left, 'hammock', left.run.body.x + 8);
    until(left, () => !!left.run.fallen); expect(left.run.fallen!.kind).toBe('woken'); // and without it, that is where it would have ended
  });
  it('whoever presses too early is shown where to let go from there', () => {
    const g = stuckOn('bin'), bin = put(g, 'bin', g.run.body.x + 14);
    until(g, () => !!g.view().thumb); const first = g.view().thumb!;
    until(g, () => g.run.body.x >= first.x - 0.3 * g.view().hik.speed); g.press(); pass(g, 2 * STEP); // a third of a second before the thumb
    const { thumb, hik } = g.view();
    expect(thumb!.down).toBe(true); expect(thumb!.x).toBeLessThan(first.x - 0.5); expect(thumb!.x).toBeLessThanOrEqual(hik.x); expect(thumb!.xEnd).toBeGreaterThan(hik.x); // it is where his thumb is
    until(g, () => g.run.body.x >= g.view().thumb!.xEnd); g.release(); until(g, () => bin.passed || !!g.run.fallen);
    expect(g.run.fallen).toBeUndefined(); expect(g.progress.memory.stuck).toBeUndefined();
  });
  it('a thing that steps aside for him has not been got past', () => {
    const g = stuckOn('bin'), bin = put(g, 'bin', g.run.body.x + 14);
    until(g, () => !!g.view().thumb); bin.away = true;
    until(g, () => bin.passed); expect(g.view().thumb).toBeUndefined(); expect(g.progress.memory.stuck).toEqual({ by: 'bin', n: 2 });
    const next = put(g, 'bin', g.run.body.x + 14); until(g, () => g.run.body.x > next.x - 3); expect(g.view().thumb).toBeUndefined(); // and that was this walk's one
  });
  it('what is being read on the pavement goes first, until the touch is a second away', () => {
    const g = createGame({ seed: 5, save: knows({ memory: { ...createProgress().memory, stuck: { by: 'bin', n: 2 } } }), tonight: 'bins' });
    g.press(); g.release(); until(g, () => !g.run.visit && !g.run.body.flying, 60); // somebody is there, and the first door is behind him
    put(g, 'bin', g.run.body.x + 1); until(g, () => !!g.run.fallen); again(g);
    expect(g.run.help).toEqual({ id: 'bin' });
    until(g, () => !g.run.body.flying); pass(g, 0.1); clear(g); expect(g.view().texts.map(t => t.key)).toContain('tonight.bins'); // he has landed, and the evening is written
    const bin = put(g, 'bin', g.run.body.x + 8);
    until(g, () => !!g.view().thumb); const { thumb, hik } = g.view();
    expect(g.run.texts.some(t => t.key === 'tonight.bins' && t.stay > 0)).toBe(true); // the line of the evening was still standing
    expect((thumb!.x - hik.x) / hik.speed).toBeLessThanOrEqual(HELP.notice + STEP); expect((thumb!.x - hik.x) / hik.speed).toBeGreaterThan(HELP.notice - 0.1);
    obey(g, () => bin.passed); expect(g.run.fallen).toBeUndefined(); expect(bin.passed).toBe(true);
  });
  it('the street and the walk are the same with and without: same seed, same steps', () => {
    const walk = (stuck: boolean): { states: string[]; thumbs: number } => {
      const memory = { ...createProgress().memory, falls: { by: 'bin' as const, n: 2 }, ...(stuck && { stuck: { by: 'bin' as const, n: 2 } }) };
      const g = createGame({ seed: 21, save: knows({ memory }) }), states: string[] = []; let thumbs = 0;
      g.press(); g.release();
      const bot = createBot(g, CLUMSY, 9);
      for (let i = 0; i < 60 / STEP && !g.run.fallen; i++) { bot.play(); g.step(); if (g.view().thumb) thumbs++; states.push(state(g) + JSON.stringify(g.drainEvents())); }
      return { states, thumbs };
    };
    const helped = walk(true), plain = walk(false);
    expect(helped.thumbs).toBeGreaterThan(0.3 / STEP); expect(plain.thumbs).toBe(0);
    expect(helped.states.length).toBeGreaterThan(20 / STEP);
    expect(helped.states).toEqual(plain.states);
  });
  it('old saves load: one from before has nothing to be stuck on, and a broken one is not believed', () => {
    const store = (text: string): Storage => { let kept: string | null = text; return { getItem: () => kept, setItem: (_k: string, v: string) => { kept = v; }, removeItem: () => { kept = null; }, clear: () => {}, key: () => null, length: 1 }; };
    const old = load(store(JSON.stringify({ version: 1, best: 212, firstDone: true, street: { woken: 2, falls: { by: 'bin', n: 3 } } })));
    expect(old.progress.memory).toEqual({ woken: 2, startled: 0, metres: 0, threeHats: false, falls: { by: 'bin', n: 3 } }); expect(old.progress.best).toBe(212);
    const g = createGame({ seed: 1, save: old.progress, dist: 30 }); expect(g.run.help).toBeUndefined(); // the thumb waits for two more
    for (const stuck of [{ by: 'unicorn', n: 2 }, { by: 'bin', n: -2 }, { by: 'bin' }, 'bin', 7, null, [], { by: 'bin', n: 1e400 }]) expect(load(store(JSON.stringify({ version: 1, street: { stuck } }))).progress.memory.stuck, JSON.stringify(stuck)).toBeUndefined();
    const save = load(store('null')); save.progress.memory.stuck = { by: 'jogger', n: 2 }; save.progress.memory.falls = { by: 'jogger', n: 4 };
    const s = store('null'); keep(save, s); expect(load(s)).toEqual(save);
  });
});

describe('the second visit knows him', () => {
  type Slip = NonNullable<ReturnType<Game['view']>['slip']>;
  /** The game is opened, and nobody touches it. Every slip in the picture for so many seconds, with the second in which it was there. */
  function opened(save: Progress, seconds = 6, g = createGame({ seed: 7, save })): { g: Game; slips: (Slip & { at: number })[] } {
    const slips: (Slip & { at: number })[] = []; let at = 0;
    const look = (): void => { const { slip } = g.view(); if (slip) slips.push({ ...slip, at }); };
    look(); pass(g, seconds, () => { at += STEP; look(); });
    return { g, slips };
  }
  it('somebody with a record sees it from the first picture, for more than two of the first three seconds, in his language', () => {
    const { slips } = opened(knows({ best: 212 }));
    expect(slips[0]).toEqual({ key: 'best', vars: { n: 212 }, t: 0, stays: 2.4, at: 0 }); // nothing to wait for
    expect(new Set(slips.map(s => `${s.key} ${s.vars?.n}`))).toEqual(new Set(['best 212']));
    const whole = slips.filter(s => s.t <= s.stays); // before the wind has it
    expect(whole.length * STEP).toBeGreaterThan(2.3); expect(slips.at(-1)!.at).toBeLessThan(3); expect(slips.at(-1)!.at).toBeGreaterThan(2.4 + SLIP.goes - 2 * STEP);
    expect(translate('en', 'best', slips[0]!.vars)).toBe('Best: 212 m too far'); expect(translate('da', 'best', slips[0]!.vars)).toBe('Rekord: 212 m for langt'); expect(translate('fa', 'best', slips[0]!.vars)).toBe('رکورد: ۲۱۲ متر زیادی');
    for (const lang of ['en', 'da', 'fa'] as const) expect(readingTime([...translate(lang, 'best', { n: 1047 })].length), lang).toBeLessThan(2.3); // it can be read in the time that it hangs there
  });
  it('also somebody who has not been past the first door yet, if he has fallen once; a stranger has nothing, and neither has the walk after a fall', () => {
    expect(opened({ ...createProgress(), best: 27 }, 1).slips[0]).toMatchObject({ key: 'best', vars: { n: 27 } });
    expect(opened(createProgress()).slips).toEqual([]); expect(opened(knows()).slips).toEqual([]);
    const { g } = opened(knows({ best: 212 }), 1); g.press(); g.release(); until(g, () => !g.run.visit && !g.run.body.flying, 60); // somebody is there
    put(g, 'bin', g.run.body.x + 1); until(g, () => !!g.run.fallen); pass(g, 3); again(g);
    pass(g, 4, () => expect(g.view().slip).toBeUndefined()); // read at leisure: no excuse comes along, and the record is not said twice
  });
  it('a phone that nobody touches says it once, however often he goes round', () => {
    const { slips } = opened(knows({ best: 212 }), 45);
    expect(slips.at(-1)!.at).toBeLessThan(3); expect(slips.length).toBeLessThanOrEqual(Math.ceil((2.4 + SLIP.goes) / STEP) + 1);
  });
  it('the first seconds are what they were: the same gate, the same hic over the same house, step for step, with the slip and without', () => {
    const walk = (slip: boolean): string[] => {
      const g = createGame({ seed: 7, save: knows({ best: 212 }) }), states: string[] = [];
      if (!slip) g.run.slip = undefined;
      expect(!!g.view().slip).toBe(slip); expect(g.view().texts.map(t => t.key)).toContain('title');
      for (let i = 0; i < 12 / STEP; i++) { if (i === Math.round(6 / STEP)) g.press(); if (i === Math.round(6.4 / STEP)) g.release(); g.step(); states.push(state(g) + JSON.stringify(g.drainEvents())); }
      return states;
    };
    const withSlip = walk(true);
    expect(withSlip).toEqual(walk(false));
    const missed = withSlip.findIndex(s => s.includes('"type":"gag"')) * STEP;
    expect(missed).toBeGreaterThan(2); expect(missed).toBeLessThan(2.5); // his own hic at his own door, 2.2 s in, as it always was
  });
  it('a save with a number that nobody could have counted: not believed, and never shown as 1e+308', () => {
    const store = (text: string): Storage => { let kept: string | null = text; return { getItem: () => kept, setItem: (_k: string, v: string) => { kept = v; }, removeItem: () => { kept = null; }, clear: () => {}, key: () => null, length: 1 }; };
    const hostile = load(store('{"version":1,"firstDone":true,"best":1e308,"missed":1e308,"closest":1e308,"chain":1e21,"lids":9007199254740992,"walks":1e300,"home":1e308,"last":1e308,"street":{"woken":1e308,"metres":1.7e308,"falls":{"by":"bin","n":1e308}}}')).progress;
    expect([hostile.best, hostile.missed, hostile.closest, hostile.chain, hostile.lids, hostile.walks, hostile.home, hostile.last, hostile.memory.woken, hostile.memory.metres, hostile.memory.falls]).toEqual([0, 0, undefined, 0, 0, 0, 0, undefined, 0, 0, undefined]);
    expect(JSON.stringify(hostile)).not.toMatch(/\de\+\d/);
    expect(opened(hostile, 1).slips).toEqual([]); // and no record of 1e+308 m at the gate
    const big = load(store('{"version":1,"best":212.7,"missed":9007199254740991,"lids":1234567890123456}')).progress; // sixteen figures can still be counted, and written
    expect([big.best, big.missed, big.lids]).toEqual([212, 9007199254740991, 1234567890123456]);
    for (const lang of ['en', 'da', 'fa'] as const) expect(translate(lang, 'missedCount', { n: big.missed })).not.toMatch(/e\+|[eE]\d/);
    expect(translate('en', 'missedCount', { n: big.missed })).toBe('Missed home 9007199254740991 times');
  });
});
