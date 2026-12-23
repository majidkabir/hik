// Section 9: until somebody touches the phone nothing can go wrong, and in the first walk ever two mistakes are free after that.
import { shortestHold } from './gaps';
import type { Live } from './live';
import { airTime, hicHeight } from './physics';
import { say, type Run } from './run';
import { hangs } from './things';
import { BODY, FIRST, GAP, TEXT } from './tuning';

export const forgiving = (run: Run): boolean => !run.touched || run.mercy > 0;

/** The thing says sorry and shuffles on. Whatever stands behind it makes room. Close to a door, or where everything must stay as it was, it steps aside instead. */
export function apologise(run: Run, q: Live, first: boolean): void {
  if (run.touched) run.mercy--;
  run.texts = run.texts.filter(t => t.key !== 'shoved'); // one apology at a time
  const { x } = run.body, to = q.x + FIRST.shove;
  const { door, zones } = run.street.at(x), fixed = zones.some(z => z.ids.includes('dejaVu') && q.x >= z.from && q.x < z.to); // three rounds, all the same
  if (fixed || to + q.w > door - GAP.beforeDoor) { q.away = true; say(run, 'note', 'shoved', x + TEXT.ahead); return; }
  const room = FIRST.room * run.street.speed(x);
  let end = Infinity;
  for (const other of [q, ...run.live.filter(o => o.x > q.x).sort((a, b) => a.x - b.x)]) {
    if (other.x > end + room) break;
    other.shovedFrom = other.x; other.shoved = 0; other.nearest = 9;
    end = other.x + FIRST.shove + other.w;
  }
  say(run, 'note', 'shoved', to - TEXT.sorry);
  if (first) showThumb(run, q, to);
}

/** Where to press and where to let go, now that the thing stands at x. */
function showThumb(run: Run, q: Live, x: number): void {
  const v = run.street.speed(run.body.x);
  if (hangs(q)) { run.thumb = { x: x - BODY.half - GAP.hangEntry * v, xEnd: x + q.w + BODY.half + GAP.spare * v }; return; }
  const hold = Math.max(FIRST.thumbHold, shortestHold(q.id, q, v)), up = x + q.w / 2 - airTime(hicHeight(hold)) / 2 * v;
  run.thumb = { x: up - hold * v, xEnd: up };
}

/** Nobody is there. The second door is the first one again, so he can go on like this all evening. */
export function goRound(run: Run): void {
  const by = FIRST.loop - FIRST.door, b = run.body;
  b.x -= by; run.wasX -= by; run.visit!.door -= by; run.visit!.from -= by;
  for (const t of run.texts) t.x -= by;
  for (const q of run.live) { q.x -= by; q.shovedFrom -= by; }
  run.seen.clear(); run.rounds++;
}
