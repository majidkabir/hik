// Section 9: until somebody touches the phone nothing can go wrong, and until he has reached the door at 60 m once, two mistakes in every go are free.
import { isChalk } from './chalk';
import { shortestHold } from './gaps';
import type { Live } from './live';
import { airTime, hicHeight } from './physics';
import { say, type Run, type Session } from './run';
import { hangs } from './things';
import { BODY, FIRST, GAP, HIC, TEXT } from './tuning';

const forgetApology = (run: Run): void => { run.texts = run.texts.filter(t => t.key !== 'shoved'); };
export const forgiving = (run: Run): boolean => !run.touched || run.mercy > 0;

/** The thing says sorry and shuffles on. Whatever stands behind it makes room. Close to a door, or where everything must stay as it was, it steps aside instead. */
export function apologise(run: Run, s: Session, q: Live): void {
  if (run.touched && (s.taught || !run.first || run.body.x > FIRST.loop)) run.mercy--; // on the way to the first door only somebody who knows about holding can use them up
  forgetApology(run);
  const { x } = run.body, to = q.x + FIRST.shove;
  const { door, zones } = run.street.at(x), last = door - GAP.beforeDoor;
  const fixed = zones.some(z => z.ids.includes('dejaVu') && q.x >= z.from && q.x < z.to); // three rounds, all the same
  if (fixed || to + q.w > last) { q.away = true; run.thumb = undefined; say(run, 'note', 'shoved', x + TEXT.ahead); return; }
  const room = FIRST.room * run.street.speed(x);
  let end = Infinity;
  for (const other of [q, ...run.live.filter(o => o.x > q.x).sort((a, b) => a.x - b.x)]) {
    if (other.x > end + room) break;
    if (other.x + FIRST.shove + other.w > last) { other.away = true; continue; }
    other.shovedFrom = other.x; other.shoved = 0; other.nearest = 9;
    end = other.x + FIRST.shove + other.w;
  }
  if (run.first) showThumb(run, q, to); else say(run, 'note', 'shoved', to - TEXT.sorry);
}

/** Somebody who has already fallen once is shown every new thing before he gets there, until he has got past it. */
export function teach(run: Run, s: Session): void {
  if (!run.first || run.thumb || !s.progress.excuses.length) return;
  const next = run.live.filter(q => !q.passed && !q.gift && !q.away && q.x > run.body.x).sort((a, b) => a.x - b.x)[0];
  if (next && !s.known.has(next.id) && next.x - run.body.x < FIRST.thumbAhead) showThumb(run, next, next.x);
}

/** Where to press and where to let go, for a thing at x. */
function showThumb(run: Run, q: Live, x: number): void {
  const v = run.street.speed(run.body.x);
  forgetApology(run); // the thumb needs the pavement for itself
  if (hangs(q)) { run.thumb = { x: x - BODY.half - GAP.hangEntry * v, xEnd: x + q.w + BODY.half + GAP.spare * v }; return; }
  const need = shortestHold(q.id, q, v), hold = need > HIC.tap ? Math.max(FIRST.thumbHold, need) : FIRST.thumbTap, up = x + q.w / 2 - airTime(hicHeight(hold)) / 2 * v;
  run.thumb = { x: up - hold * v, xEnd: up };
}

/** Nobody is there. The second door is the first one again, so he can go on like this all evening. */
export function goRound(run: Run): void {
  const by = run.visit!.door - FIRST.door, b = run.body;
  run.live = run.live.filter(q => q.x < b.x); // what stands behind the second door is not behind the first
  b.x -= by; run.wasX -= by; run.wasLeft -= by; run.visit!.door -= by; run.visit!.from -= by;
  forgetApology(run); run.thumb = undefined;
  for (const t of run.texts) if (!isChalk(t.style)) t.x -= by;
  for (const q of run.live) { q.x -= by; q.wasX -= by; q.shovedFrom -= by; }
  run.seen.clear(); run.rounds++;
}
