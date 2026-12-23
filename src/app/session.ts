// Playing, pausing, leaving and coming back. No document and no window in here, so that every order of events can be tested.
import type { GameAudio, GameEvent, GameView } from '../contract';
import type { Game } from '../core/game';
import type { Loop } from './loop';
import type { Screens } from './screens';

export interface Parts {
  game: Game; audio: GameAudio; loop: Loop;
  screens: Pick<Screens, 'show' | 'back' | 'top' | 'tell' | 'open' | 'deep' | 'pausing'>;
  feel(events: GameEvent[], view: GameView): void;
  keep(): void;                     // the save
  between(): void;                  // a new walk begins
  words(view: GameView): string;    // what a screen reader says after a fall
}
export interface Session {
  down(at: number): void; up(at: number): void;
  tick(now: number): void;
  stop(now: number): void;
  /** `finger`: a touch did it, and is already a hold. */
  carryOn(now: number, finger?: boolean): void;
  away(now: number): void; here(now: number): void;
  /** The back button. False when there is nothing to go back to. */
  back(now: number): boolean;
  view(now: number): GameView | undefined; // nothing when a page covers the street
  readonly resting: boolean;               // nothing much moves
}

const DOZING = 3; // seconds after a fall, when only his z's still move

export function createSession({ game, audio, loop, screens, feel, keep, between, words }: Parts): Session {
  let stopped = 0;

  /** Sound, vibration and saving happen at the touch itself, not at the next picture. */
  function react(): void {
    const events = game.drainEvents(), view = game.view(loop.part);
    audio.events(events); audio.frame(view); feel(events, view);
    if (events.some(worthKeeping)) keep();
    if (events.some(e => e.type === 'restart')) between();
    if (events.some(e => e.type === 'fall')) screens.tell(words(view));
  }
  function stop(now: number): void {
    if (screens.open || game.over) return; // after a fall there is nothing to pause
    stopped = now; screens.show('pause'); audio.suspend();
  }
  return {
    down(at) {
      audio.unlock();
      if (screens.open) return;
      loop.advance(at); game.press(); react();
    },
    up(at) {
      audio.unlock();
      if (screens.open) return; // he keeps it in until the walk goes on
      loop.advance(at); game.release(); react();
    },
    tick(now) {
      if (screens.open) loop.start(now); else loop.advance(now);
      react();
      screens.top(game.over);
    },
    stop,
    carryOn(now, finger = false) {
      screens.show(undefined); audio.resume(); loop.resume(now);
      if (!finger) game.release();
    },
    away(now) {
      game.bank(); keep();
      if (game.over) audio.suspend(); else stop(now);
    },
    here(now) {
      if (screens.open && !game.over) return;
      audio.resume(); loop.start(now);
    },
    back(now) {
      if (screens.open ? !screens.deep && !game.over : game.over) return false;
      if (screens.open) screens.back(); else stop(now);
      return true;
    },
    view(now) {
      if (screens.pausing) return { ...game.view(loop.part), paused: (now - stopped) / 1000 };
      return screens.open ? undefined : game.view(loop.part);
    },
    get resting() { const { fallen } = game.run; return screens.open || (!!fallen && fallen.t > DOZING); },
  };
}
const worthKeeping = (e: GameEvent): boolean => e.type === 'fall' || (e.type === 'gag' && e.phase === 'turn');
