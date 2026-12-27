// Section 17: the street remembers. Counters in the save, one small drawing each, and nobody says a word about it.
import type { ObstacleId, Remembered } from '../contract';
import type { Progress, Run, Session } from './run';
import { tally } from './wishes';
import { HELP, NOTICED } from './tuning';

export interface Memory {
  woken: number;                    // times that Preben was woken
  startled: number;                 // lamp posts
  metres: number;                   // in all
  threeHats: boolean;               // at once
  falls?: { by: ObstacleId; n: number }; // the same thing, so many goes running
  cement?: number[];                // version 1.5: his footprints in wet cement, metres from its front edge. They are in every piece of it from now on
  stuck?: { by: ObstacleId; n: number }; // version 1.3: the same thing, so many short goes running, and he has not got past the one that the thumb came back for (first.ts). Apart from `falls`, which the street goes by
}
export const createMemory = (): Memory => ({ woken: 0, startled: 0, metres: 0, threeHats: false });

/** What can be seen of it. Looked up when a go begins, so that nothing changes before his eyes. */
export function remembered({ memory: m, lids, notes, home }: Progress): Remembered | undefined {
  const r: Remembered = {};
  if (m.woken >= NOTICED.woken) r.preben = true;
  if (lids >= NOTICED.lids) r.mats = true;
  if (m.startled >= NOTICED.startled) r.glasses = true;
  if (notes.includes('lace')) r.gap = true;
  if (m.threeHats) r.photo = true;
  if (m.metres >= NOTICED.metres) r.sign = true;
  if (home) r.wave = true;
  if (m.falls && m.falls.n % NOTICED.falls === 0) r.cushion = m.falls.by; // for one go. After three more it is there again
  return Object.keys(r).length ? r : undefined;
}

/** A go is over, because he fell or because he is home. */
export function endOfGo(run: Run, s: Session): void {
  const m = s.progress.memory, by = run.fallen?.by;
  if (!run.touched) return;
  m.metres += Math.max(0, Math.floor(run.body.x - run.from));
  if (run.fallen?.kind === 'woken') m.woken++;
  if (by) m.falls = { by, n: m.falls?.by === by ? m.falls.n + 1 : 1 };
  m.stuck = by && run.body.x - run.from < HELP.short ? { by, n: m.stuck?.by === by ? m.stuck.n + 1 : 1 } : undefined; // whoever walks far, or home, is not stuck on anything
  tally(run, s);
}
