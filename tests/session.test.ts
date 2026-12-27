// Pausing, leaving and coming back, with a real game and pretend everything else.
import { describe, expect, it } from 'vitest';
import type { GameAudio } from '../src/contract';
import { createFingers } from '../src/app/input';
import { createLoop } from '../src/app/loop';
import type { Screen } from '../src/app/screens';
import { createSession, type Session } from '../src/app/session';
import { createProgress } from '../src/core/run';
import { createGame, type Game } from '../src/core/game';
import { translate } from '../src/content/strings';
import { clear, emptyStreet, put, until } from './play';

function open(game: Game = emptyStreet(100)) {
  let page: Screen | undefined, trail: Screen[] = [], playing = true, clock = 1000, saved = 0;
  const audio = { unlock() {}, setOn() {}, suspend() { playing = false; }, resume() { playing = true; }, events() {}, frame() {} } satisfies GameAudio;
  const loop = createLoop(() => game.step()); loop.start(clock);
  const screens = {
    show(s: Screen | undefined) { page = s; trail = []; }, back() { const last = trail.pop(); if (last) page = last; else session.carryOn(clock); },
    top() {}, tell() {}, get open() { return !!page; }, get deep() { return trail.length > 0; }, get pausing() { return page === 'pause'; },
  };
  const session: Session = createSession({ game, audio, loop, screens, feel() {}, keep() { saved++; }, between() {}, words: () => '' }), fingers = createFingers(session);
  return {
    game, session, fingers, screens,
    wait(ms: number) { for (let t = 0; t < ms; t += 10) { clock += 10; session.tick(clock); } },
    go(to: Screen) { if (page) trail.push(page); page = to; },
    down: (id = 1) => fingers.down(id, clock), up: (id = 1) => fingers.up(id, clock),
    pause: () => session.stop(clock), away() { fingers.forget(); session.away(clock); }, here: () => session.here(clock),
    carryOn: (finger = false) => session.carryOn(clock, finger),
    get playing() { return playing; }, get page() { return page; }, get saved() { return saved; }, get body() { return game.run.body; },
  };
}

describe('pausing while he holds', () => {
  it('lifting the finger lets nothing out until the walk goes on', () => {
    const a = open(); a.down(); a.wait(400); a.pause(); a.up(); a.wait(2000);
    expect(a.body).toMatchObject({ holding: true, flying: false });
    a.carryOn(); expect(a.body.flying).toBe(true);
  });
  it('carrying on with a touch goes on holding', () => {
    const a = open(); a.down(); a.wait(400); a.pause(); a.up(); const { hold } = a.body;
    a.carryOn(true); a.fingers.forget(); a.down(); a.wait(50);
    expect(a.body.holding).toBe(true); expect(a.body.hold).toBeGreaterThan(hold);
  });
  it('the same when another app comes in front', () => {
    const a = open(); a.down(); a.wait(400); a.away(); a.up(); a.here(); a.wait(500);
    expect(a.page).toBe('pause'); expect(a.playing).toBe(false); expect(a.body).toMatchObject({ holding: true, flying: false });
  });
});

it('touches behind a page do nothing', () => {
  const a = open(); a.pause(); const { x } = a.body;
  for (let i = 0; i < 10; i++) { a.down(); a.wait(50); a.up(); }
  expect(a.body).toMatchObject({ holding: false, x });
});
it('the sound comes back after leaving from the fridge', () => {
  const a = open(); put(a.game, 'bin', a.body.x + 1); a.wait(1500); expect(a.game.over).toBe(true);
  a.go('fridge'); a.away(); expect(a.playing).toBe(false);
  a.here(); expect(a.playing).toBe(true);
  a.session.back(0); expect(a.page).toBeUndefined(); expect(a.playing).toBe(true);
});
it('the back button goes back, pauses, and leaves', () => {
  const a = open();
  expect(a.session.back(0)).toBe(true); expect(a.page).toBe('pause');
  a.go('settings'); expect(a.session.back(0)).toBe(true); expect(a.page).toBe('pause');
  expect(a.session.back(0)).toBe(false);
});
it('after a fall back leaves at once, and nothing can be paused', () => {
  const a = open(); put(a.game, 'bin', a.body.x + 1); a.wait(1500);
  expect(a.session.back(0)).toBe(false); a.pause(); expect(a.page).toBeUndefined();
  a.go('fridge'); expect(a.session.back(0)).toBe(true); expect(a.page).toBeUndefined(); expect(a.session.back(0)).toBe(false);
});
it('nothing can be paused while he is still falling, and leaving then is only quiet', () => {
  const a = open(); put(a.game, 'bin', a.body.x + 1); until(a.game, () => !!a.game.run.fallen); expect(a.game.over).toBe(false);
  a.pause(); expect(a.page).toBeUndefined(); a.away(); expect(a.page).toBeUndefined(); expect(a.playing).toBe(false);
  a.here(); expect(a.playing).toBe(true); a.wait(1000); expect(a.game.over).toBe(true);
});
it('the record is kept without a fall, and the chalk line stays where it was', () => {
  const save = { ...createProgress(), best: 50, firstDone: true }, a = open(emptyStreet(70, { save }));
  a.wait(1000); a.away();
  expect(save.best).toBeGreaterThan(70); expect(a.saved).toBeGreaterThan(0);
  a.carryOn(); put(a.game, 'bin', a.body.x + 1.2); until(a.game, () => !!a.game.run.fallen);
  expect(a.game.view().texts.map(t => t.key)).toContain('newBest');
});
it('nobody there: leaving keeps no record', () => {
  const save = createProgress(), a = open(createGame({ seed: 1, save })); a.wait(9000); a.away();
  expect(save.best).toBe(0);
});
it('a second finger waits, and takes over when the first goes up', () => {
  const a = open(); a.down(1); a.wait(200); a.down(2); a.wait(100); expect(a.body.hold).toBeCloseTo(0.3, 1);
  a.up(1); expect(a.body.flying).toBe(true); expect(a.body.holding).toBe(true);
  a.up(2); expect(a.body.waiting).toBeGreaterThan(0);
  const b = open(); b.down(1); b.down(2); b.up(2); b.wait(100); expect(b.body.holding).toBe(true);
});
it('he rests, and so does the phone, a while after a fall and on a page', () => {
  const a = open(); expect(a.session.resting).toBe(false); expect(a.session.view(0)?.paused).toBeUndefined();
  a.pause(); expect(a.session.resting).toBe(true); expect(a.session.view(3000)!.paused).toBeGreaterThan(0);
  a.go('settings'); expect(a.session.view(0)).toBeUndefined();
});

describe('the excuse outlives the thumb', () => {
  /** He falls over a bin. A finger comes down `after` ms later and goes up again. How long the excuse is in the picture of the walk that follows, in ms, and what the picture says it is. */
  function restartAfter(after: number): { shown: number; key?: string; excuse: string; walking: boolean; began: number } {
    const a = open(emptyStreet(2, { letters: key => [...translate('en', key)].length })), fell = a.game.run;
    put(a.game, 'bin', a.body.x + 1); while (!a.game.run.fallen) a.wait(10);
    const excuse = a.session.view(0)!.texts.find(t => t.style === 'excuse' && t.key.startsWith('fall.'))!.key;
    a.wait(after); a.down(); a.wait(50); a.up();
    let began = after + 50; while (a.game.run === fell) { a.wait(10); began += 10; }
    clear(a.game);
    let shown = 0, key: string | undefined;
    for (let t = 0; t < 5000; t += 10) { const slip = a.session.view(0)?.slip; if (slip) { shown += 10; key = slip.key; } a.wait(10); }
    return { shown, key, excuse, walking: !a.game.run.fallen, began };
  }
  it('a touch a tenth of a second after the fall: the next walk begins at half a second, and the excuse is in the picture for the first two seconds of it', () => {
    const { shown, key, excuse, walking, began } = restartAfter(100);
    expect(began).toBeGreaterThanOrEqual(480); expect(began).toBeLessThanOrEqual(520); // the quick restart is as it was
    expect(key).toBe(excuse); expect(translate('en', excuse)).not.toBe(excuse);
    expect(shown).toBeGreaterThanOrEqual(1200); expect(shown).toBeLessThanOrEqual(2900);
    expect(walking).toBe(true);
  });
  it('a touch three seconds after the fall: it has been read, and nothing comes along', () => {
    const { shown, key, began } = restartAfter(3000);
    expect(began).toBeLessThanOrEqual(3070); expect(shown).toBe(0); expect(key).toBeUndefined();
  });
});

describe('a door', () => {
  it('is told to the stage, which may then draw less sharply without waiting for a fall; a new walk is told as before', () => {
    const game = emptyStreet(150), loop = createLoop(() => game.step()); let clock = 1000, doors = 0, walks = 0; loop.start(clock);
    const audio = { unlock() {}, setOn() {}, suspend() {}, resume() {}, events() {}, frame() {} } satisfies GameAudio;
    const screens = { show() {}, back() {}, top() {}, tell() {}, open: false, deep: false, pausing: false };
    const session = createSession({ game, audio, loop, screens, feel() {}, keep() {}, between() { walks++; }, door() { doors++; }, words: () => '' });
    for (let i = 0; i < 2500 && !doors; i++) { clock += 16; session.tick(clock); }
    expect(doors).toBe(1); expect(walks).toBe(0); expect(game.run.fallen).toBeUndefined();
  });
});

describe('the sound comes back with him', () => {
  it('a touch after a fall wakes the sound, also when the phone told of the leaving and never of the coming back', () => {
    const game = emptyStreet(150), loop = createLoop(() => game.step()); let clock = 1000, asleep = false; loop.start(clock);
    const audio = { unlock() {}, setOn() {}, suspend() { asleep = true; }, resume() { asleep = false; }, events() {}, frame() {} } satisfies GameAudio;
    const screens = { show() {}, back() {}, top() {}, tell() {}, open: false, deep: false, pausing: false };
    const session = createSession({ game, audio, loop, screens, feel() {}, keep() {}, between() {}, words: () => '' });
    game.run.fallen = { t: 5 } as never;                       // he lies there
    session.away(clock); expect(asleep).toBe(true);           // a notification, the share sheet, another app
    session.down(clock += 16); expect(asleep).toBe(false);
  });
});
