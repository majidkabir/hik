// Band D of the further things, from 2050 m: what is done a step at a time, and is not the business of one thing alone (live.ts).
import type { Run, Session } from './run';
import { BODY, PAPERS, STEP } from './tuning';

/** The paper boy. Only his bundles are in the way (live.ts); he himself is a picture: he rings, overtakes, rides ahead for as long as he has something to throw, and is gone. */
export function stepBoy(run: Run, s: Session): void {
  const b = run.body, front = b.x + BODY.half, p = run.boy;
  if (p) { p.t += STEP; if (boyOf(run)!.gone > PAPERS.gone) run.boy = undefined; return; }
  const first = run.live.find(q => q.id === 'paperboy' && !q.nth && !q.called && !q.away && q.x - front <= PAPERS.throws + PAPERS.rings * run.street.speed(b.x));
  if (!first) return;
  first.called = true;
  run.boy = { t: 0, xs: run.street.at(first.x).things.filter(t => t.id === 'paperboy' && t.x >= first.x && t.x < first.x + 20).map(t => t.x) };
  if (!run.boy.xs.length) run.boy.xs = run.live.filter(t => t.id === 'paperboy' && t.x >= first.x).map(t => t.x);
  s.emit({ type: 'thing', id: 'paperboy', what: 'bell' });
}
/** Where he rides, metres from the middle of Hik to his back wheel; `wind`: 0..1 his arm goes back, -1..0 it has thrown; `gone`: seconds since the last throw. */
export function boyOf(run: Run): { at: number; wind: number; beat: number; gone: number } | undefined {
  const p = run.boy, b = run.body;
  if (!p) return undefined;
  const v = run.street.speed(b.x), until = p.xs.map(x => (x - b.x - BODY.half - PAPERS.throws) / v), next = until.find(u => u > 0), last = until.filter(u => u <= 0).at(-1), gone = next === undefined ? -(last ?? 0) : 0;
  const k = Math.min(1, p.t / PAPERS.comes), at = -PAPERS.back + (PAPERS.ahead + PAPERS.back) * k * (2 - k) + 3.5 * gone * gone;
  const wind = last !== undefined && last > -0.25 ? -1 - last / 0.25 : next !== undefined && next < PAPERS.winds ? 1 - next / PAPERS.winds : 0, every = p.xs.length > 1 ? (p.xs[1]! - p.xs[0]!) / v : 0.85;
  return { at, wind, beat: next === undefined ? 0 : 1 - Math.min(1, next % every / every), gone };
}
