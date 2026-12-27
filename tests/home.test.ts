// Section 16: does he ever get home?
import { describe, expect, it } from 'vitest';
import type { GameAudio, GameEvent } from '../src/contract';
import { createAloud } from '../src/app/aloud';
import { createFingers } from '../src/app/input';
import { createLoop } from '../src/app/loop';
import { keep, load } from '../src/app/saves';
import { createSession } from '../src/app/session';
import { translate } from '../src/content/strings';
import { WISHES } from '../src/content/wishes';
import type { Game } from '../src/core/game';
import { createProgress, type Progress } from '../src/core/run';
import { HOME, HOUSE, STEP, WISH } from '../src/core/tuning';
import { keyMetres } from '../src/core/visit';
import { refill } from '../src/core/wishes';
import { emptyStreet, hics, pass, put, until } from './play';

/** Somebody who has done enough for her; `home`: how often he has been in. */
function ready(home = 0): Progress {
  const p: Progress = { ...createProgress(), firstDone: true, wishes: WISHES.slice(0, WISH.enough).map(w => w.id), list: [], home };
  refill(p, true); return p;
}
const near = (g: Game): number => keyMetres(g.run.visit!, g.run.body.x);
/** Walks to her door and touches so many seconds before it is due. */
function touch(before: number, save = ready(), dist = 40): Game {
  const g = emptyStreet(dist, { save });
  until(g, () => !!g.run.visit && !g.run.body.flying);
  const v = g.run.street.speed(g.run.body.x);
  until(g, () => (near(g) - HOUSE.due) / v <= before + STEP / 2);
  g.press();
  return g;
}
const types = (list: GameEvent[]): string[] => list.map(e => e.type);
const atLock = (g: Game): boolean => g.run.home?.phase === 'lock';

describe('the evening when she wants only him', () => {
  it.each([STEP, 0.05, 0.25, 0.5, 0.75])('touched %f s before it is due, it does not slip, and the key goes in', before => {
    const g = touch(before), cms: number[] = [];
    const events = until(g, () => { const { keyCm } = g.view().house!; if (keyCm !== undefined) cms.push(Math.round(keyCm)); return atLock(g); });
    expect(types(events).filter(t => t === 'homing' || t === 'lock')).toEqual(['homing', 'lock']); expect(hics(events)).toEqual([]);
    for (const n of [64, 30, 11, 3, 2, 1, 0]) expect(cms).toContain(n);
    for (let i = 1; i < cms.length; i++) expect(cms[i]!).toBeLessThanOrEqual(cms[i - 1]!);
    expect(g.run.body.x).toBeCloseTo(g.run.visit!.door - HOUSE.keyAhead, 6);
  });
  it('from one metre to the lock it takes 1.7 to 2.3 s, and longest for the last three centimetres', () => {
    const g = touch(STEP); let three = 0;
    until(g, () => near(g) <= HOUSE.due); const t = g.run.t; until(g, () => { if (near(g) <= 0.03) three ||= g.run.t; return atLock(g); });
    expect(g.run.t - t).toBeGreaterThan(1.7); expect(g.run.t - t).toBeLessThan(2.3); expect(g.run.t - three).toBeGreaterThan(0.24);
  });
  it('0.85 s too early is an ordinary slip', () => {
    const g = touch(0.85), events = until(g, () => g.run.visit!.since !== undefined);
    expect(types(events)).not.toContain('homing'); expect(g.run.body.slipped || g.run.visit!.cm === undefined).toBe(true); expect(g.progress.home).toBe(0);
  });
  it('a moment too late: his own hic was first', () => {
    const g = touch(-0.05); expect(g.run.visit!.since).toBeGreaterThan(0); expect(g.run.visit!.homing).toBeFalsy();
  });
  it('letting go at 4 cm is an ordinary miss, and the next door is another chance', () => {
    const g = touch(0.1); until(g, () => near(g) <= 0.04); g.release();
    const events = g.drainEvents();
    expect(events.some(e => e.type === 'measure' && e.cm === 4)).toBe(true); expect(g.progress.home).toBe(0);
    until(g, () => g.run.visit === undefined); expect(g.run.justYou).toBe(true); expect(g.homeward).toBe(false);
  });
  it('he stands there for as long as the finger is down, and only letting go lets him in', () => {
    const g = touch(0.1); until(g, () => atLock(g)); const { x } = g.run.body, v0 = g.view();
    const events = pass(g, 60); expect(hics(events)).toEqual([]); expect(atLock(g)).toBe(true); expect(g.run.body.x).toBe(x);
    const v = g.view(); expect(v.texts).toEqual([]); expect(v.marks).toEqual([]); expect(v.camX).toBe(v0.camX); expect(v.streetW).toBe(v0.streetW);
    expect(v.house).toMatchObject({ phase: 'approach', keyCm: 0 }); expect(v.hik).toMatchObject({ mode: 'visit', y: 0 }); expect(v.hik.x).toBeCloseTo(v.house!.x - 0.45, 6); expect(v.hik.shoes).toBeUndefined();
    g.release(); expect(g.run.home).toMatchObject({ phase: 'in', t: 0 }); expect(g.run.home!.held).toBeCloseTo(60, 0); expect(hics(g.drainEvents())).toEqual([]);
  });
  it('in, dark, a hic, and touches count when the street is asleep; then the bin, and everything is as before but for a shoe', () => {
    const g = touch(0.1); until(g, () => atLock(g)); g.release(); g.drainEvents();
    pass(g, HOME.in + STEP); expect(g.run.home!.phase).toBe('dark');
    pass(g, HOME.touch - 0.1); g.press(); g.release(); expect(g.run.home!.phase).toBe('dark');
    expect(types(pass(g, HOME.dark - HOME.touch + 0.2))).toEqual(['homeHic']); expect(g.view().home!.phase).toBe('hic'); pass(g, 100); expect(g.view().home!.phase).toBe('hic');
    expect(g.over).toBe(false);
    g.press(); g.release(); expect(g.view().home!.phase).toBe('out');
    const events = until(g, () => !g.run.home); expect(g.drainEvents().concat(events).filter(e => e.type === 'hic')).toHaveLength(1);
    expect(events.some(e => e.type === 'measure')).toBe(false);
    const v = g.view(); expect(v.hik.shoes).toBe(true); expect(v.house).toMatchObject({ sock: true, bag: true, phase: 'turn' }); expect(v.remembers?.wave).toBe(true);
    until(g, () => !g.run.body.flying); expect(g.view().texts.filter(t => t.style === 'measure')).toEqual([]); expect(g.view().texts.some(t => t.key === 'miss.overRoof')).toBe(true);
    until(g, () => !g.run.visit, 10); expect(g.run.body.x).toBeGreaterThan(60); expect(g.progress.closest).toBeUndefined();
    g.run.body.clock = 0; put(g, 'bin', g.run.body.x + 1.5); until(g, () => !!g.run.fallen); // and now the last ones are back on the list
    const list = g.view().wishes!; expect(list.map(w => w.id)).not.toContain('justYou'); expect(list).toHaveLength(3); expect(list.every(w => w.fresh)).toBe(true);
  });
  it('falling keeps "Just you" on the list', () => {
    const g = emptyStreet(20, { save: ready() }); put(g, 'bin', g.run.body.x + 1.5); until(g, () => !!g.run.fallen);
    expect(g.view().wishes).toEqual([{ id: 'justYou', done: undefined }]);
  });
  it('is still true after the app was closed, at any time after letting go', () => {
    let text = ''; const store = { getItem: () => text, setItem: (_: string, t: string) => { text = t; } } as unknown as Storage;
    const g = touch(0.1); until(g, () => atLock(g)); g.release();
    keep({ progress: g.progress, settings: { sound: true, music: true, vibration: true } }, store);
    const { progress } = load(store); expect(progress.home).toBe(1); expect(progress.best).toBeGreaterThan(50);
    const again = emptyStreet(20, { save: progress }).view(); expect(again.hik.shoes).toBe(true); expect(again.house?.sock ?? true).toBe(true);
  });
});

describe('once he has been home', () => {
  it('the best there is at a door lets him in, and nothing else does', () => {
    for (const before of [STEP, 0.03, 0.05]) { const g = touch(before, ready(1)); until(g, () => atLock(g) || g.run.visit!.since !== undefined); expect(atLock(g), String(before)).toBe(true); }
    for (const before of [0.08, 0.2, 0.5]) { const g = touch(before, ready(1)), events = until(g, () => atLock(g) || g.run.visit!.since !== undefined); expect(atLock(g), String(before)).toBe(false); expect(hics(events)).toHaveLength(1); }
  });
  it('then the walk is over: a touch in the dark begins another one', () => {
    const save = ready(1), g = touch(0.02, save), { run } = g; until(g, () => atLock(g)); g.release(); expect(save.home).toBe(2);
    pass(g, HOME.in + HOME.touch + 0.1); expect(g.view().after).toBeDefined(); g.press();
    expect(g.run).not.toBe(run); expect(g.run.shoes).toBe(true); expect(g.homeward).toBe(false);
  });
  it('and it leaves no outline on the pavement, because nobody sat down; but it was a walk of this sitting', () => {
    const save = { ...ready(1), best: 300, last: 33 }, g = touch(0.02, save); until(g, () => atLock(g)); g.release();
    expect(save.last).toBeUndefined(); g.bank(); expect(save.last).toBeUndefined(); // also when the game is put away while he is in there
    pass(g, HOME.in + HOME.touch + 0.1); g.press();
    expect(g.view().texts.some(t => t.style === 'last')).toBe(false); expect(g.run.lastWas).toBe(0); expect(g.run.sittingWas).toBeGreaterThan(50);
    const first = { ...ready(), best: 300, last: 33 }, f = touch(0.1, first); until(f, () => atLock(f)); f.release(); f.bank();
    expect(first.last).toBe(33); // the first time he comes out again and walks on: the fall will say where that ended
  });
  it('before that, somebody who has done less does not get in however well he does it', () => {
    const save = { ...createProgress(), firstDone: true }, g = touch(STEP, save), events = until(g, () => g.run.visit!.since !== undefined);
    expect(types(events)).not.toContain('homing');
  });
});

describe('leaving the app in the middle', () => {
  function open(game: Game) {
    let page: string | undefined, playing = true, clock = 1000, told: string[] = [];
    const audio = { unlock() {}, setOn() {}, suspend() { playing = false; }, resume() { playing = true; }, events() {}, frame() {} } satisfies GameAudio, loop = createLoop(() => game.step()); loop.start(clock);
    const screens = { show(s: string | undefined) { page = s; }, back() {}, top() {}, tell(t: string) { told.push(t); }, get open() { return !!page; }, deep: false, get pausing() { return page === 'pause'; } };
    const session = createSession({ game, audio, loop, screens, feel() {}, keep() {}, between() {}, words: createAloud((k, v) => translate('en', k, v)) }), fingers = createFingers(session);
    return {
      session, told, wait(s: number) { for (let t = 0; t < s * 100; t++) { clock += 10; session.tick(clock); } }, down: () => fingers.down(1, clock), up: (lost = false) => fingers.up(1, clock, lost),
      away() { fingers.forget(); session.away(clock); }, here: () => session.here(clock), get page() { return page; }, get playing() { return playing; },
    };
  }
  function creeping() { const g = touch(0.1), a = open(g); a.down(); until(g, () => near(g) < 0.5); return { g, a }; }
  it('on his way in: the street waits, he does the rest by himself, and stands there until somebody lets go', () => {
    const { g, a } = creeping(); a.away(); a.up(); expect(a.page).toBeUndefined(); expect(a.playing).toBe(false);
    const { x } = g.run.body; a.wait(5); expect(g.run.body.x).toBe(x);
    a.here(); expect(a.playing).toBe(true); a.down(); a.wait(0.1); a.up(); a.wait(4); expect(atLock(g)).toBe(true); a.wait(30); expect(atLock(g)).toBe(true);
    a.down(); a.wait(1); expect(atLock(g)).toBe(true); a.up(); expect(g.run.home!.phase).toBe('in');
  });
  it('with the key in the lock he still holds; in the dark it stays dark', () => {
    const { g, a } = creeping(); a.wait(3); expect(atLock(g)).toBe(true); a.away(); a.up(); a.wait(5); a.here(); a.wait(1); expect(atLock(g)).toBe(true);
    a.down(); a.up(); a.wait(6); expect(g.run.home!.phase).toBe('dark'); const { t } = g.run.home!; a.away(); a.wait(20); expect(g.run.home!.t).toBe(t); a.here(); a.wait(1); expect(g.run.home!.t).toBeGreaterThan(t);
  });
  it('a finger that the system takes away has not let go', () => {
    const { g, a } = creeping(); a.up(true); a.wait(4); expect(atLock(g)).toBe(true);
    const h = touch(0.1, { ...createProgress(), firstDone: true }), b = open(h); b.down(); b.up(true); expect(h.run.visit!.since).toBeDefined(); // at any other door it has
  });
  it('nothing can be paused, and the back button leaves', () => {
    const { a } = creeping(); a.session.stop(0); expect(a.page).toBeUndefined(); expect(a.session.back(0)).toBe(false);
  });
  it('is read aloud, once', () => {
    const { a } = creeping(); a.wait(3); a.up(); a.wait(30); expect(a.told).toEqual(['Sorry I\'m late. There you are.', '0 m too far']);
    a.down(); a.up(); a.wait(4); expect(a.told.at(-1)).toBe('Someone has to put the bin out.');
  });
});
