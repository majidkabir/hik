// Section 9: until somebody touches the phone nothing can go wrong, and until he has reached the door at 60 m once, two mistakes in every go are free.
import { waysPast } from './bot';
import { isChalk } from './chalk';
import { shortestHold } from './gaps';
import type { Live } from './live';
import type { Memory } from './memory';
import { Pace } from './pace';
import { airTime, hicHeight } from './physics';
import { say, type Help, type Run, type Session } from './run';
import { hangs } from './things';
import { BODY, FIRST, GAP, HELP, HIC, KINDER, RUNS, STEP, TEXT } from './tuning';
import { slowsOf, windsOf } from './far-d';
import { meet, type Foothold } from './way';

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

/** A go begins: is he stuck on something? Then the thumb comes back in it, once. */
export const helpFor = ({ stuck }: Memory): Help | undefined => (stuck && stuck.n >= KINDER.twice ? { id: stuck.by } : undefined);

/**
 * The thumb comes back for what beat him twice: at the first one of that kind in this go, from where to press to where to let go, and never as a word.
 * Where and for how long is asked of the way-finder that proves the streets, from where he is and with the hiccup he has in him, so the pencil never shows a touch that the rules would not keep:
 * if his own hic comes first, the thumb stands behind its landing; if he is holding already, only the arrow is left to wait for; if he gets past by doing nothing, there is no thumb.
 * It is reckoned again only when he does something (lands, presses, takes off), never step by step. It changes nothing but `run.thumb`: the street and the walk are the same with and without.
 */
export function comeBack(run: Run): void {
  const h = run.help, b = run.body;
  if (!h || h.over || !run.touched) return; // a phone that nobody touches goes on as it always did
  const q = h.key === undefined ? run.live.filter(o => o.id === h.id && !o.passed && o.x > b.x).sort((a, c) => a.x - c.x)[0] : run.live.find(o => o.key === h.key);
  if (!q) return; // none of them is in sight yet
  h.key = q.key;
  if (run.thumb ? run.thumb !== h.thumb : !!h.thumb) { h.over = !!h.thumb; return; } // another lesson has the pavement; or this one has been wiped away, and once is once
  const held = h.held, v = run.street.speed(b.x), wipe = (): void => { if (!b.holding) run.thumb = h.thumb = h.plan = undefined; }; // while he holds, the arrow stays: he is waiting for it
  h.held = b.holding;
  if (h.thumb && held && !b.holding && b.x >= h.thumb.xEnd - HELP.near * v) { h.over = true; return; } // he has let go where it said, or nearly. The pencil has said its piece, and it stays until he is over
  const ahead = run.live.filter(o => !o.away && !o.harmless && !o.startled && o.id !== 'kerb' && o.x + o.w > b.x - BODY.half).sort((a, c) => a.x - c.x); // a kerb is trouble, and never the end
  const turn = ahead[0] === q && q.x - b.x <= HELP.ahead * (v + (RUNS[q.id]?.speed ?? 0)) && !run.visit && !b.bed && !b.nearly && !b.over && b.cured <= 0 && run.clear <= 0 && !(q.shoved !== undefined && q.shoved < FIRST.shoveTime);
  if (!turn) { wipe(); h.sig = undefined; return; }
  const sig = `${b.holding ? Math.round((run.t - b.hold) / STEP) : ''}|${b.flying}|${Math.round((run.t - b.sinceLand) / STEP)}|${q.shoved === undefined}`;
  if (sig !== h.sig) { // he has done something: reckon again
    h.sig = sig;
    const hop = touchFor(run, q, ahead[1]), pace = new Pace(b.x, run.street.speed); pace.winds = windsOf(run.live); pace.setSlows(slowsOf(run.live));
    if (!hop) wipe(); // nothing to press for now
    else h.plan = { x: hop.press > 0 ? pace.xAt(hop.press) : b.x + hop.press * v, xEnd: pace.xAt(hop.hop.t - (hop.hop.late ?? 0)) };
  }
  const { plan } = h;
  if (!plan || (h.thumb && Math.abs(plan.x - h.thumb.x) < HELP.same && Math.abs(plan.xEnd - h.thumb.xEnd) < HELP.same)) return;
  if (!h.thumb && plan.x - b.x > HELP.notice * v && run.texts.some(t => t.from === undefined && t.stay > 0 && !isChalk(t.style))) return; // what is being read there goes first, until the touch is a second away
  forgetApology(run); // the thumb needs the pavement for itself
  run.thumb = h.thumb = plan;
}
/** The first touch of a way: back from its end to where he stands. */
function firstTouch(way: Foothold): Foothold | undefined {
  let hop: Foothold | undefined;
  for (let f: Foothold | undefined = way; f?.before; f = f.before) if (!f.own) hop = f;
  return hop;
}
/**
 * The touch that takes him past q, as plainly as it can be done, with the kindest margin there is: over it (the top of the hop over the middle of the thing), held in all the way under a lamp post,
 * a hic that the bicycles hear in time, and under Preben or the washing either held in or let out in good time before. Never a trick, like walking under a cone that he has set off.
 * `next`: what comes after it, so that he does not come down in that. Nothing if he gets past without a touch, or if no plain way is left. Somebody who is holding already is shown where to let go, plain or not.
 */
function touchFor(run: Run, q: Live, next?: Live): Foothold | undefined {
  const b = run.body, at = meet(new Pace(b.x, run.street.speed), q), middle = (at.from + at.to) / 2, under = hangs(q) && q.lo >= BODY.stand, light = q.id === 'torch'; // band G: held in for as long as it is on him, or out in good time before
  const plain = (f: Foothold): boolean => f.press <= at.to && (q.id === 'bikes' ? f.hop.t <= at.from : under || light || f.land >= at.from);
  const off = (f: Foothold): number => (q.id === 'bikes' ? f.hop.t : hangs(q) || light ? f.hop.hold : Math.abs(f.hop.t + airTime(f.hop.height) / 2 - middle));
  for (const known of next ? [[q, next], [q]] : [[q]]) for (const margin of HELP.margins) {
    const ways = waysPast(run, known, margin);
    if (!ways.length) continue;
    if (!b.holding && ways.some(w => !firstTouch(w))) return undefined; // left alone, he gets past
    const touches = ways.map(firstTouch).filter((f): f is Foothold => !!f), best = touches.filter(plain).sort((f, g) => off(f) - off(g))[0] ?? (b.holding ? touches[0] : undefined);
    if (best) return best;
  }
  return undefined;
}
/** He is past the one that the thumb came back for. That is what it was for: the count begins again. If it only stepped aside for him, he has not got past anything. */
export function gotPast(run: Run, s: Session, q: Live): void {
  if (run.help?.key !== q.key) return;
  if (run.thumb && run.thumb === run.help.thumb) run.thumb = undefined;
  run.help = undefined;
  if (!q.away) s.progress.memory.stuck = undefined;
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
