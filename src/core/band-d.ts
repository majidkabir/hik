// Band D of the further things, from 2050 m: what is done a step at a time, and is not the business of one thing alone (live.ts).
import type { Run, Session } from './run';
import type { GameView } from '../contract';
import type { Live } from './live';
import { hangs } from './things';
import { clamp } from './physics';
import { BODY, FOG, PAPERS, STEP } from './tuning';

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

/** The fog that he is in, if he is in any. */
export const fogOf = (run: Run): Live | undefined => run.live.find(q => q.id === 'fog' && !q.away && run.body.x > q.x && run.body.x < q.x + q.w);
/** What stands in the fog is heard before it can be seen: once each, low or high. */
export function stepFog(run: Run, s: Session): void {
  for (const q of run.live) if (q.misty) {
    if (q.heard !== undefined) q.heard += STEP; else if (!q.away && q.x - run.body.x - BODY.half <= FOG.pings) { q.heard = 0; s.emit({ type: 'thing', id: 'fog', what: hangs(q) ? 'high' : 'low' }); }
  }
}
/** The picture of it: how thick it is where he is, how far he sees, and where the sounds came from. */
export function fogView(run: Run, x: number): GameView['fog'] {
  const q = fogOf(run);
  if (!q) return undefined;
  return { thick: clamp(Math.min(x - q.x, q.x + q.w - x) / FOG.fades), sees: FOG.sees, pings: run.live.filter(o => o.misty && o.heard !== undefined && o.heard < FOG.shows && o.x > x).map(o => ({ x: o.x + o.w / 2, y: hangs(o) ? 1.3 : 0.5, k: o.heard! / FOG.shows })) };
}
