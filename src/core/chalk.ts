// Section 7: where he sat down last time. Chalk on the pavement from his own earlier walks, and what is said about it after a fall.
// The street does not know about any of it: it is written on the pavement like the record line, and the same seed gives the same street with and without.
import type { ChalkId, PavementText } from '../contract';
import type { Progress, Run, Session } from './run';
import { CHALK, TEXT } from './tuning';

export type OwnLine = Exclude<ChalkId, 'record'>;
export const isChalk = (style: PavementText['style']): style is ChalkId => style === 'record' || style === 'last' || style === 'sitting';

/**
 * What is drawn in a go that begins at `start`, apart from the record line. Nothing in the first metres (`first`), and nothing within CHALK.apart metres of something that counts for more:
 * the record line first, then the outline of last time, then the line of this sitting. Two that lie closer together would be one smudge, and two things to be proud of in the same second.
 * `both`: the last walk was the furthest of this sitting, so the outline stands for both.
 */
export function chalkFor(best: number, last: number, sitting: number, start: number, first: number = CHALK.from): { style: OwnLine; x: number; both?: boolean }[] {
  const from = start + first, clear = (x: number, of: number | false): boolean => of === false || Math.abs(x - of) >= CHALK.apart;
  const record = best > start + TEXT.stays && best, outline = last > from && clear(last, record) && last, line = sitting > from && clear(sitting, record) && clear(sitting, outline) && sitting;
  return [...(outline ? [{ style: 'last' as const, x: outline, both: sitting === outline || undefined }] : []), ...(line ? [{ style: 'sitting' as const, x: line }] : [])];
}

/** A go begins: the chalk is already there. Somebody new has none: the pencil thumb needs the pavement for itself. `first`: metres at the beginning that are kept free of it. */
export function chalkUp(run: Run, start: number, first: number = CHALK.from): void {
  run.texts = run.texts.filter(t => t.style !== 'last' && t.style !== 'sitting');
  for (const { style, x, both } of chalkFor(run.bestWas, run.lastWas, run.sittingWas, start, first)) run.texts.push({ key: `${style}Line`, x, t: 0, style, stay: 0, both });
}

/** He walks over it. Small and proud: an event, so that sound and drawing can answer, and no word. Not on a walk that nobody walks, and not when he was carried past it. */
export function walkOver(run: Run, { emit }: Session): void {
  const x = run.body.x;
  if (!run.touched) return;
  for (const t of run.texts) {
    if (!isChalk(t.style) || t.passed !== undefined || x <= t.x || x - t.x > CHALK.stride) continue;
    t.passed = 0;
    if (t.style !== 'record') emit({ type: 'line', id: t.style, n: t.x, both: t.both });
  }
}

/**
 * After a fall at `n` whole metres: the sentence about the nearer of the two, if it is nearer than the record. It stands where "Best" would stand.
 * Both equally near: the one that is still ahead of him. The same walk was both: last time.
 */
export function comparison(run: Run, n: number): { key: string; vars: { n: number } } | undefined {
  const { lastWas: last, sittingWas: sitting, bestWas: best } = run, off = (x: number): number => (x > 0 ? Math.abs(n - x) : Infinity);
  const id: OwnLine = off(sitting) < off(last) || (off(sitting) === off(last) && sitting !== last) ? 'sitting' : 'last', x = id === 'last' ? last : sitting;
  if (off(x) === Infinity || off(x) >= Math.abs(n - best)) return undefined;
  return { key: `${id}${n < x ? 'Short' : n > x ? 'Past' : 'Same'}`, vars: { n: Math.abs(n - x) } };
}

/** A walk that somebody walked is over at `n` whole metres: that was this sitting, too. Where he sat down is kept with the record (bank() in ending.ts). */
export function sitDown(s: Session, n: number): void { s.sitting = Math.max(s.sitting, n); }
/** He went in at his own door. Nobody sat down anywhere. */
export function comeHome(progress: Progress): void { progress.last = undefined; }
