// The state of one walk home. The other modules in this folder change it, view.ts turns it into a picture.
import type { FallKind, GagId, GameEvent, ObstacleId, PavementText, PickupId, PlaceId, TrickId } from '../contract';
import type { Body } from './body';
import type { Live } from './live';
import type { Random } from './random';
import type { Street } from './street';
import { TEXT } from './tuning';

/** What is kept between walks. */
export interface Progress { best: number; closest?: number; missed: number; excuses: string[]; notes: GagId[]; firstDone: boolean }
export const createProgress = (): Progress => ({ best: 0, missed: 0, excuses: [], notes: [], firstDone: false });

export interface Visit {
  door: number; gag: GagId;
  from: number;           // where the gate is
  walk?: number;          // the first visit ever is on tiptoe
  since?: number;         // seconds since the hic that sent him over
  hicAt: number; landed?: boolean;
  cm?: number; before?: number; // the measurement, and the best one until then
}
export interface Snack { key: number; id: PickupId; x: number; y: number; wasX: number; wasY: number; t: number; taken: number }
/** `stay`: seconds that it waits at the left edge before it scrolls away, so that it is always read whole. */
export interface Written extends PavementText { stay: number }
export interface Fallen { kind: FallKind; by: ObstacleId; t: number; vy: number }

export interface Run {
  t: number; seed: number;
  street: Street; body: Body;
  wasX: number; wasY: number; wasLeft: number; wasWidth: number; wasStride: number; // one step ago, for drawing in between
  live: Live[]; seen: Set<number>;  // keys of things and pick-ups that have already come to life
  snacks: Snack[]; texts: Written[];
  gag: GagId; lastGag: GagId;       // at the next door, and at the last one
  visit?: Visit; fallen?: Fallen;
  finger: boolean;                  // down, also when he cannot use it
  hicX?: number;                    // where the last hic came out
  stride: number; full: boolean;    // the hold has reached full power
  sandwich: boolean; safe: number; clear: number; // seconds that nothing can hit him, seconds that things step aside
  hatOff: number;
  first: boolean;                   // the first walk ever
  touched: boolean; rounds: number; // has anybody touched since the game was opened; how often he has gone round without
  mercy: number; thumb?: { x: number; xEnd: number };
  stumble: number;                  // seconds since he tripped over the gift kerb, 0 = not
  nears: { x: number; y: number; cm: number; t: number }[];
  eager: boolean;                   // touched too soon after a fall: he starts again as soon as he may
  dropping: boolean;                // the finger that started this go is still down, or just was
  bestWas: number;                  // the record when this go began
  passedBest: boolean; place: PlaceId; tricks: TrickId[];
}
export interface Session {
  progress: Progress; random: Random; emit: (e: GameEvent) => void;
  gags: GagId[];                    // still to come, when all have been seen
  known: Set<ObstacleId>;           // what somebody new has got past, so that the thumb need not show it any more
  taught: boolean;                  // has once held it in long enough to see what that does
  goes: number;                     // how often he has started again since the game was opened
}
export function say(run: Run, style: PavementText['style'], key: string, x: number, vars?: PavementText['vars']): void {
  run.texts.push({ key, vars, x, t: 0, style, stay: TEXT.stay[style] ?? 0 });
}
