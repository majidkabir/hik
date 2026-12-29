// Tonight's street (server/README.md): one street a night, the same for everybody in the world, and a walk on it that can be walked again to the last digit.
import type { GameEvent, GameView, TonightId } from '../contract';
import { TONIGHT } from '../content/tonight';
import { carried } from './ending';
import { createGame, type Game } from './game';
import { createRandom, nextSeed, pickOne } from './random';
import { createProgress, MEETS, type Progress, type Session } from './run';
import type { Street } from './street';
import { put, read, START, toBytes, toText, type Place, type Touch } from './tape';
import { FALL, GAG_ORDER, STEP } from './tuning';

/** The number of the rules. It must go up with every release in which a walk could end anywhere else than before: `node tools/board-bundle.mjs check` says so (server/README.md). */
export const RULES: number = 3;
/** Steps after which a walk is no longer kept. An hour. */
export const LONGEST = 3600 / STEP;

const DAY = 86_400_000, NOON = DAY / 2;
/** The night that this moment belongs to. It begins at 12:00 UTC, so that it is evening somewhere when it does, and nowhere the middle of one. */
export const nightOf = (ms: number): number => Math.floor((ms - NOON) / DAY);
export const nightBegins = (night: number): number => night * DAY + NOON;
/** Weeks go from the night that begins on a Monday to the one that begins on a Sunday. */
export const weekOf = (night: number): number => Math.floor((night + 3) / 7);
export const firstNightOf = (week: number): number => week * 7 - 3;

/** The one place that says which street it is. */
export const seedOf = (night: number, rules: number = RULES): number => nextSeed(nextSeed((Math.imul(night, 0x9e3779b1) ^ Math.imul(rules, 0x5bd1e995)) >>> 0));
/** And what kind of evening. Never one of those that come once, because in them he may get home, or a door is somebody else's. */
export const eveningOf = (night: number, rules: number = RULES): TonightId => pickOne(createRandom(seedOf(night, rules) ^ 0x2545f491), TONIGHT.filter(t => t.kind === 'common')).id;

/**
 * Everybody begins as the same man: he knows the way, has met everything, has seen every way to miss a door, and has no list on the fridge. Nothing of anybody's own save is in it.
 * `firstDone` stays as it is, whatever happens: as long as it is false the wishes have nothing to say (wishes.ts). In `excuses` stands one that nobody has, so that the thumb does not explain "again" to him (ending.ts).
 */
export function beginning(): Progress {
  return Object.defineProperty({ ...createProgress(), walks: 100, lids: 100, met: [...MEETS], notes: [...GAG_ORDER], excuses: ['known'] }, 'firstDone', { get: () => false, set() {}, enumerable: true });
}
/** The street of a night, and he drops in at its beginning. */
export function openStreet(night: number, letters?: (key: string) => number, rules: number = RULES): Game {
  return createGame({ seed: seedOf(night, rules), save: beginning(), dist: 0, later: true, rows: true, tonight: eveningOf(night, rules), letters });
}
/** Streets that have been made already, for whoever walks many walks on the same one: making it is a third of the work. A street is made in one order whoever asks, and nobody who walks on it changes it (tests/shared.test.ts freezes one). */
export function keepStreets(most = 3): (night: number) => Game {
  const kept = new Map<number, Street>();
  return night => {
    const game = openStreet(night), street = kept.get(night) ?? game.run.street;
    kept.delete(night); kept.set(night, street); game.run.street = street;
    if (kept.size > most) kept.delete(kept.keys().next().value!);
    return game;
  };
}
/** One touch of a walk. A finger that is down before the first step is the one that said "again": letting go in the air is then no hiccup, as in game.ts. */
export function apply(game: Game, { step, down }: Touch): void {
  if (!down) { game.release(); return; }
  game.press();
  if (step === 0) game.run.dropping = true;
}

/** How it ended. `metres`: exactly. */
export interface Ending { metres: number; by: string; kind: string }
export interface Walk {
  readonly night: number; readonly rules: number;
  readonly steps: number;           // walked so far; once he has fallen, up to and with the one in which he fell
  readonly ending?: Ending;
  readonly touches: string;         // all of them
  /** What has come since the last time that somebody asked. */
  piece(): string;
}
export const endingOf = ({ run }: Game): Ending | undefined => run.fallen && { metres: Math.max(0, run.body.x), by: run.fallen.by, kind: run.fallen.kind };

export interface SharedGame extends Game { readonly walk: Walk }
export interface SharedOptions {
  letters?: (key: string) => number;
  /** A walk begins, before its first step. */
  begins?(walk: Walk): void;
  /** He has fallen. */
  ends?(walk: Walk): void;
}
/**
 * The game for tonight's street, for the app: a Game like any other (session.ts needs not know), but every go is on the same street, and every touch is written down in steps.
 * What happens between two steps is no part of a walk: pauses, a turned screen, a lost finger (which is a finger that goes up) and the app in the background leave nothing on the tape but their touches.
 */
export function createShared(tonight: number | (() => number), o: SharedOptions = {}): SharedGame {
  let game!: Game, walk!: Walk & { steps: number; ending?: Ending }, touch!: (down: boolean) => void, finger = false, eager = false, rest: GameEvent[] = [];
  function begin(): void {
    const bytes: number[] = [], at: Place = { ...START }, night = typeof tonight === 'number' ? tonight : tonight(); let sent = 0; // asked for each go: at noon the street changes, but not under his feet
    game = openStreet(night, o.letters); eager = false;
    walk = { night, rules: RULES, steps: 0, get touches() { return toText(bytes); }, piece() { const text = toText(bytes.slice(sent)); sent = bytes.length; return text; } };
    touch = down => { const t = { step: walk.steps, down }; put(bytes, at, t); apply(game, t); };
    o.begins?.(walk);
  }
  function restart(): void {
    const slip = carried(game.run, { letters: o.letters } as Session);
    rest = [...game.drainEvents(), { type: 'restart' }];
    begin(); game.run.slip = slip;
    if (finger) touch(true);
  }
  begin();
  return {
    press() { finger = true; if (!walk.ending) touch(true); else if (game.over) restart(); else eager = true; },
    release() { finger = false; if (!walk.ending) touch(false); },
    leave() { this.release(); }, // he is never on his way in on this street
    step() {
      game.step();
      if (walk.ending) { if (eager && game.run.fallen!.t >= FALL.lock) restart(); return; }
      walk.steps++; walk.ending = endingOf(game);
      if (walk.ending) o.ends?.(walk);
    },
    view(part = 1): GameView {
      const v = game.view(part);
      if (!v.after) return v;
      const { street, tonight } = game.run, { place, night: n } = street.spot(0);
      return { ...v, after: { place, night: n, tonight } };
    },
    drainEvents() { const list = [...rest, ...game.drainEvents()]; rest = []; return list; },
    drainLines: () => game.drainLines(),
    bank() {}, newSitting() {}, // there is nothing to keep: the board does that
    restart,
    get homeward() { return false; },
    get over() { return game.over; },
    get progress() { return game.progress; },
    get run() { return game.run; },
    get walk() { return walk; },
  };
}

export type Rerun = ({ ok: true } & Ending) | { ok: false; why: 'rules' | 'night' | 'steps' | 'touches' | 'fellBefore' | 'stillWalking' };
/** Whoever looks on while a walk is walked again (hands.ts): before every step, and what the thumb does in it. */
export type Watch = (game: Game, step: number, now: readonly Touch[]) => void;
/** A walk that is being walked again, so many steps at a time: `go` says how it ended, or nothing yet. `open`: keepStreets(), for many. */
export interface Rerunning { go(most: number): Rerun | undefined; readonly step: number }
export function startRerun(night: number, rules: number, touches: string | Uint8Array, steps: number, open: (night: number) => Game = openStreet, watch?: Watch): Rerunning {
  const never = (why: Exclude<Rerun, { ok: true }>['why']): Rerunning => ({ step: 0, go: () => ({ ok: false, why }) });
  if (rules !== RULES) return never('rules');
  if (!Number.isSafeInteger(night) || Math.abs(night) > 1e6) return never('night');
  if (!Number.isSafeInteger(steps) || steps < 1 || steps > LONGEST) return never('steps');
  const bytes = typeof touches === 'string' ? toBytes(touches) : touches, list = bytes && read(bytes);
  if (!list || (list.length && list[list.length - 1]!.step >= steps)) return never('touches');
  const game = open(night); let step = 0, i = 0;
  return {
    get step() { return step; },
    go(most) {
      for (const until = Math.min(steps, step + most); step < until;) {
        const from = i;
        while (i < list.length && list[i]!.step === step) apply(game, list[i++]!);
        watch?.(game, step, from === i ? NONE : list.slice(from, i));
        game.step(); game.drainEvents(); game.drainLines(); step++;
        if (game.run.fallen && step < steps) return { ok: false, why: 'fellBefore' };
      }
      if (step < steps) return undefined;
      const ending = endingOf(game);
      return ending ? { ok: true, ...ending } : { ok: false, why: 'stillWalking' };
    },
  };
}
/** Walks a walk again, all of it. `touches`: the tape, as text or as bytes. */
export const rerun = (night: number, rules: number, touches: string | Uint8Array, steps: number, open?: (night: number) => Game): Rerun => startRerun(night, rules, touches, steps, open).go(Infinity)!;
const NONE: readonly Touch[] = [];

/** The end of somebody's walk, to look at: his own touches, played by the game itself. It has to be walked from the beginning; `work` does so, a little at a time, until `ready`. */
export interface Show { readonly ready: boolean; /** 0..1 */ readonly done: number; work(most?: number): void; step(): void; view(part?: number): GameView; drainEvents(): GameEvent[]; /** He lies there. The rest is his sleep. */ readonly over: boolean }
export function createShow({ night, touches, steps }: { night: number; touches: string; steps: number }, seconds = 10): Show | undefined {
  const bytes = toBytes(touches), list = bytes && read(bytes); if (!list || steps > LONGEST) return undefined;
  const game = openStreet(night), from = Math.max(0, steps - Math.round(seconds / STEP)); let step = 0, i = 0;
  const go = (): void => { while (i < list.length && list[i]!.step === step) apply(game, list[i++]!); game.step(); step++; };
  return {
    get ready() { return step >= from; }, get done() { return from ? Math.min(1, step / from) : 1; }, get over() { return !!game.run.fallen; },
    work(most = 600) { for (let n = 0; n < most && step < from && !game.run.fallen; n++) { go(); game.drainEvents(); } if (game.run.fallen) step = Math.max(step, from); }, // of a walk that is none there is nothing more to see
    step() { if (step >= from) go(); }, view: part => ({ ...game.view(part), after: undefined }), drainEvents: () => game.drainEvents(),
  };
}
