// How often is too often. Ten minutes in, a joke that comes every six seconds is a noise,
// so everything that can be recognised has to wait its turn, over all the runs of an evening.
import { rnd } from './dsp';

export const MINUTE = 62;
export function createBudget(now: () => number) {
  const last = new Map<string, number>();
  const ago = (what: string): number => now() - (last.get(what) ?? -9999);
  const mark = (what: string): void => { last.set(what, now()); };
  return {
    ago, mark,
    /** True at most once in so many seconds. */
    fair(what: string, seconds = MINUTE): boolean { if (ago(what) < seconds) return false; mark(what); return true; },
    /** One of these that has not been heard for a while, or nothing. */
    any<T extends string>(list: readonly T[], seconds = MINUTE): T | undefined {
      const rested = list.filter((n) => ago(n) >= seconds); if (!rested.length) return undefined;
      const n = rested[Math.floor(rnd() * rested.length)]!; mark(n); return n;
    },
  };
}
export type Budget = ReturnType<typeof createBudget>;
