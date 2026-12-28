// The others on tonight's street while he walks it: which of them are drawn, who is announced, and when he has walked past somebody. Pure, no drawing in here.
// Most people lie close to the gate, so most of them say nothing: one at a time is announced, and never two in the same breath.
import type { Sleeper } from './board-wire';

export const APART = 3.4, ANNOUNCED = 30, BREATH = 9, SAID = 1.7; // metres between two that are drawn; metres before somebody that he is announced; metres that somebody must be ahead to be worth it; seconds that the answer stays
/** Whoever is drawn: never two within a few metres, so that there are never more than three in the picture. The one that counts for him goes before the others. */
export function chosen(all: readonly Sleeper[], best: number | undefined): { list: Sleeper[]; rival?: Sleeper } {
  const rival = best === undefined ? undefined : all.find(s => s.metres > best), list: Sleeper[] = rival ? [rival] : [];
  for (const s of all) if (s !== rival && s.metres > 2 && list.every(q => Math.abs(q.metres - s.metres) >= APART)) list.push(s);
  return { list: list.sort((a, b) => a.metres - b.metres), rival };
}
export type Said = { kind: 'ahead'; who: Sleeper; metres: number } | { kind: 'past'; who: Sleeper; n: number; way: 1 | 2 | 3; t: number };
export interface Others {
  /** Every picture. x: where he is; t: seconds of this walk. Returns what has just happened. */
  walk(x: number, t: number): 'past' | undefined;
  /** What the slip in the corner says now. */
  readonly said: Said | undefined;
  /** Seconds since he walked past somebody who had been announced. */
  proud(t: number): number | undefined;
  since(id: string, t: number): number | undefined;
  readonly list: readonly Sleeper[]; readonly rival?: Sleeper;
}
/** For one walk. */
export function createOthers(all: readonly Sleeper[], best?: number): Others {
  const { list, rival } = chosen(all, best), past = new Map<string, number>(); let target: Sleeper | undefined, last: { who: Sleeper; n: number; way: 1 | 2 | 3; at: number } | undefined, n = 0, before = 0, from = 0, said: Said | undefined;
  return {
    list, rival, get said() { return said; },
    proud: t => (last && t - last.at < 1 ? t - last.at : undefined),
    since: (id, t) => { const at = past.get(id); return at === undefined ? undefined : t - at; },
    walk(x, t) {
      let what: 'past' | undefined; for (const s of list) if (s.metres <= x && !past.has(s.id)) past.set(s.id, s.metres < before + 3 ? t : -99); // not whoever he was carried over
      if (target && x > target.metres) { const over = all.filter(s => s.metres > from && s.metres <= x).length; last = { who: target, n: over, way: (n++ % 3 + 1) as 1, at: t }; target = undefined; what = 'past'; }
      before = x;
      if (!target && !(last && t - last.at < SAID)) { const next = rival && rival.metres > x + 1 && rival.metres < x + ANNOUNCED ? rival : list.find(s => s.metres > x + BREATH && s.metres < x + ANNOUNCED); if (next) { target = next; from = x; } }
      said = last && t - last.at < SAID ? { kind: 'past', who: last.who, n: last.n, way: last.way, t: t - last.at } : target ? { kind: 'ahead', who: target, metres: Math.max(1, Math.ceil(target.metres - x)) } : undefined;
      return what;
    },
  };
}
