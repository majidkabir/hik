// Band H of the further things (3570 to 3990 m, things-100.md 74 to 80, for masters): what each of them does. The numbers are at the end of tuning.ts.
import type { Follower, GameView } from '../contract';
import type { Live } from './live';
import { clamp, isLoud } from './physics';
import type { Run, Session } from './run';
import { did, note } from './step';
import { isPit } from './things';
import { BODY, FOLLOWERS, SOFT, STEP } from './tuning';

export const TRAIN: readonly Follower[] = ['cat', 'duckling', 'snail'];
/** Who walks behind him, and how many he has got past without waking anybody. */
export interface Train { who: number; quiet: number; loud: boolean; joined: number[]; helped: number[]; warned?: number }

/** A hiccup has been heard: was it a loud one? */
export function heardH(run: Run, height: number): void {
  if (run.train && isLoud(height)) run.train.loud = true;
}
/** He has got past something. Three of them running without a loud one, and somebody walks behind him. */
export function passedH(run: Run, s: Session, q: Live): void {
  const t = run.train;
  if (q.id === 'followers' && !q.away) { run.train ??= { who: 0, quiet: 0, loud: false, joined: [], helped: [] }; did(run, s, q, 'sees'); return; }
  if (!t || q.away || q.id === 'kerb' || SOFT.includes(q.id)) return; // only what could have stopped him counts
  t.quiet = t.loud ? 0 : t.quiet + 1; t.loud = false;
  if (t.quiet < FOLLOWERS.quiet || t.who >= TRAIN.length) return;
  t.quiet = 0; t.joined[t.who] = 0; t.helped[t.who] = 9; s.emit({ type: 'thing', id: 'followers', what: TRAIN[t.who]! }); t.who++;
  note(run, 'followers');
}
/** They walk, and they help. Nothing that they do can spoil a way that was proved without them. */
function stepTrain(run: Run, s: Session): void {
  const t = run.train, b = run.body;
  if (!t) return;
  for (let i = 0; i < t.who; i++) { t.joined[i]! += STEP; t.helped[i]! += STEP; }
  if (t.who > 0) for (const q of run.live) if (q.id === 'pigeons' && !q.harmless && !q.away && q.off === undefined && q.x > b.x && q.x - b.x - BODY.half < FOLLOWERS.sees) { q.off = 0; q.harmless = true; t.helped[0] = 0; s.emit({ type: 'pigeons', hat: false }); }
  if (t.who > 1) for (const q of run.live) if (isPit(q) && !q.away && q.key !== t.warned && q.x > b.x && q.x - b.x < FOLLOWERS.warns * run.street.speed(b.x)) { t.warned = q.key; t.helped[1] = 0; s.emit({ type: 'thing', id: 'followers', what: 'hole' }); }
}
/** For whoever draws them. */
export function trainView(run: Run): GameView['hik']['train'] {
  const t = run.train;
  if (!t?.who) return undefined;
  return TRAIN.slice(0, t.who).map((who, i) => ({ who, behind: FOLLOWERS.behind[i]!, up: FOLLOWERS.up[i]!, join: clamp(t.joined[i]! / FOLLOWERS.joins), help: t.helped[i]! < FOLLOWERS.helps ? Math.sin(Math.PI * t.helped[i]! / FOLLOWERS.helps) : 0 }));
}

/** Once a step, for all of them. */
export function stepH(run: Run, s: Session): void {
  stepTrain(run, s);
}
