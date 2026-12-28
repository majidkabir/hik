// Playing, pausing, leaving and coming back. No document and no window in here, so that every order of events can be tested.
import type { GameAudio, GameEvent, GameView } from '../contract';
import type { Game } from '../core/game';
import type { Loop } from './loop';
import type { Screens } from './screens';

export interface Parts {
  game: Game; audio: GameAudio; loop: Loop;
  screens: Pick<Screens, 'show' | 'back' | 'top' | 'tell' | 'open' | 'deep' | 'pausing'> & { readonly lively?: boolean }; // lively: that page moves (src/app/street.ts)
  feel(events: GameEvent[], view: GameView): void;
  keep(): void;                     // the save
  goesOn?(): void;                  // after a pause, before the next step
  between(): void;                  // a new walk begins
  door?(): void;                    // he has come to a door: nothing is in the way for a moment
  words(events: GameEvent[], view: GameView): string | undefined; // what a screen reader says now, if anything
}
export interface Session {
  down(at: number): void; up(at: number): void; lost(at: number): void;
  tick(now: number): void;
  stop(now: number): void;
  /** `finger`: a touch did it, and is already a hold. */
  carryOn(now: number, finger?: boolean): void;
  /** `clock`: the time of day in ms, which goes on while the phone sleeps. Away for longer than a sitting lasts, and what comes after is another one. */
  away(now: number, clock?: number): void; here(now: number, clock?: number): void;
  /** The back button. False when there is nothing to go back to. */
  back(now: number): boolean;
  view(now: number): GameView | undefined; // nothing when a page covers the street
  readonly resting: boolean;               // nothing much moves
}

const DOZING = 3; // seconds after a fall, when only his z's still move
export const SITTING = 30 * 60 * 1000; // ms away after which he has got up from the game: the chalk line of "this sitting" starts again (src/core/chalk.ts)

export function createSession({ game, audio, loop, screens, feel, keep, between, door, words, goesOn }: Parts): Session {
  let left: number | undefined; // when the game was put away, by the clock on the wall
  let stopped = 0, gone = false; // gone: the app was left while he was on his way in. No page comes up; the street waits until somebody is back

  /** Sound, vibration and saving happen at the touch itself, not at the next picture. */
  function react(): void {
    const events = game.drainEvents(), view = game.view(loop.part);
    audio.events(events); audio.frame(view); feel(events, view);
    if (events.some(worthKeeping)) keep();
    if (events.some(e => e.type === 'restart')) between(); else if (door && events.some(e => e.type === 'gate')) door();
    const aloud = words(events, view);
    if (aloud) screens.tell(aloud);
  }
  function stop(now: number): void {
    if (screens.open || game.run.fallen || game.homeward) return; // after a fall there is nothing to pause, not even while he is still falling, and on the way in nothing that can
    stopped = now; screens.show('pause'); audio.suspend();
  }
  function back(now: number): void { gone = false; audio.resume(); if (!screens.open) goesOn?.(); loop.start(now); }
  return {
    down(at) {
      audio.unlock();
      if (gone) back(at);
      if (screens.open) return;
      audio.resume(); // he is here, whatever the phone said last: it may tell of the leaving and never of the coming back
      loop.advance(at); game.press(); react();
    },
    up(at) {
      audio.unlock();
      if (screens.open) return; // he keeps it in until the walk goes on
      loop.advance(at); game.release(); react();
    },
    lost(at) { // a call, or the edge of the screen: that is not letting go
      if (!game.homeward || screens.open) { this.up(at); return; }
      loop.advance(at); game.leave(); react();
    },
    tick(now) {
      if (screens.open || gone) loop.start(now); else loop.advance(now);
      react();
      screens.top(game.homeward ? undefined : game.over);
    },
    stop,
    carryOn(now, finger = false) {
      screens.show(undefined); audio.resume(); goesOn?.(); loop.resume(now);
      if (!finger) game.release();
    },
    away(now, clock = now) {
      left ??= clock;
      game.bank(); keep();
      if (game.homeward) { game.leave(); gone = true; }
      if (game.run.fallen || gone) audio.suspend(); else stop(now);
    },
    here(now, clock = now) {
      if (left !== undefined && clock - left > SITTING) game.newSitting();
      left = undefined;
      if (screens.open && !game.over) return;
      back(now);
    },
    back(now) {
      if (screens.open ? !screens.deep && !game.over : game.over || game.homeward) return false;
      if (screens.open) screens.back(); else stop(now);
      return true;
    },
    view(now) {
      if (screens.pausing) return { ...game.view(loop.part), paused: (now - stopped) / 1000 };
      return screens.open ? undefined : game.view(loop.part);
    },
    get resting() { const { fallen, home } = game.run; return screens.open ? !screens.lively : (!!fallen && fallen.t > DOZING) || (home?.phase === 'hic' && home.t > DOZING * 2); },
  };
}
const worthKeeping = (e: GameEvent): boolean => e.type === 'fall' || e.type === 'wish' || e.type === 'homeIn' || (e.type === 'gag' && e.phase === 'turn');
