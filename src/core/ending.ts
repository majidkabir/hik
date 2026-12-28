// Section 8: how a walk ends, and what he writes home about it.
import type { ObstacleId, TrickId } from '../contract';
import { fly } from './body';
import { comparison, sitDown } from './chalk';
import { fallKind, type Live } from './live';
import { clamp, upSpeed } from './physics';
import { pickOne } from './random';
import { getToKnow, say, type Progress, type Run, type Session } from './run';
import { nightAt } from './otherway';
import { fogOf } from './band-d';
import { CURE, MUSICIAN, OTHERWAY } from './tuning';
import { FALL, GAP, HARMLESS, HIC, KIND, NEARLY, NEW, SANDWICH, SLIP, STEP, TEXT, WORDED } from './tuning';

/** Tricks that have an excuse of their own. */
const EXCUSED: readonly TrickId[] = ['oneEye', 'dejaVu', 'words', 'lean'];

/** The sandwich takes the fall. */
export function saveWithSandwich(run: Run, s: Session, q: Live): void {
  const b = run.body, up = upSpeed(SANDWICH.pop);
  run.sandwich = false; run.safe = SANDWICH.safe;
  q.harmless = true; q.plank = q.id === 'undrawn';
  fly(b, b.y, up, HIC.gravity, (up + Math.sqrt(up * up + 2 * HIC.gravity * b.y)) / HIC.gravity);
  s.emit({ type: 'sandwichUsed' });
  say(run, 'note', 'sandwichUsed', b.x + TEXT.ahead);
}

export function fall(run: Run, s: Session, q: Live): void {
  const { body, street } = run, { progress } = s, kind = fallKind(q), n = Math.max(0, Math.floor(body.x));
  run.fallen = { kind, by: q.id, ...(q.id === 'scooters' ? { key: q.key } : {}), t: 0, vy: Math.min(0, body.vy) };
  body.holding = false; run.thumb = undefined;
  if (run.touched) s.short = run.t < KIND.within ? s.short + 1 : 0;
  getToKnow(s, q.id);
  s.emit({ type: 'fall', kind, by: q.id });
  run.texts = run.texts.filter(t => t.still === undefined);
  const chosen = chooseExcuse(run, s, q); // always drawn, so that night 3 changes nothing but the words
  const excuse = wrongWay(run, progress.excuses, chosen) ?? chosen, x = body.x;
  if (!progress.excuses.includes(excuse)) progress.excuses.push(excuse);
  say(run, 'excuse', 'sorry', x); say(run, 'excuse', `fall.${excuse}`, x);
  say(run, 'score', 'score', x, { n });
  if (run.tonight === 'hush') say(run, 'score', run.woken ? 'woke' : 'wokeNone', x, { n: run.woken });
  say(run, 'score', 'homeWas', x, { n: Math.max(1, Math.ceil(street.at(body.x).door - body.x)) });
  const nearer = comparison(run, n); // one sentence about how far: further than ever, or the chalk that was nearest, or the record if it was near
  if (run.bestWas > 0 && n > run.bestWas) say(run, 'score', 'newBest', x); else if (nearer) say(run, 'score', nearer.key, x, nearer.vars); else if (run.bestWas > 0 && n >= run.bestWas * FALL.nearly) say(run, 'score', 'best', x, { n: run.bestWas }); // her list hangs there otherwise
  if (kind === 'out') for (const t of run.texts) if (t.style === 'excuse' || t.style === 'score') t.t = -NEARLY.looks; // he writes when he has landed, not while he is still looking at us
  if (progress.firstDone && run.touched) progress.walks++;
  bank(run, progress);
  if (run.touched) sitDown(s, n);
}
/** Keeps the distance so far, also when the game is closed in the middle of a walk: the record, and where this walk has got to. If it goes on, the fall says where it ended. */
export function bank(run: Run, progress: Progress): void {
  if (!run.touched) return;
  const n = Math.floor(run.body.x);
  progress.best = Math.max(progress.best, n);
  if (!run.home) progress.last = n > 0 ? n : undefined; // inside his own door he has not sat down anywhere
}

/** Band B: what he blames. Some further things never end a walk themselves, and have his excuses all the same: he fell over something else while they lasted. */
function still(run: Run): Live['id'] | undefined {
  if ((run.squeak ?? 0) > 0) return 'squeak'; // the shoe told them he was coming
  if (run.cure && !run.cure.did && run.cure.t < CURE.blames) return 'cure'; // he was given advice, and took it badly
  if ((run.leaves ?? 0) > 0) return 'leaves'; // there were leaves in his eyes
  if (run.posted && run.posted.back === undefined) return run.posted.swept ? 'sweeper' : 'letterbox'; // his hat is in the post
  if (run.calmed) return run.calmed; // band I: he had no hiccup to walk with
  if (run.busker && run.busker.t < MUSICIAN.blames) return 'musician'; // band I: he had a musician of his own
  if (fogOf(run)) return 'fog'; // band D: he could not see it
  return undefined;
}
/** Night 3 goes the other way, and the first time that ends a walk it was that. Later now and then. Not where he has something newer to say: a thing from further out has words of its own. */
function wrongWay(run: Run, seen: readonly string[], chosen: string): string | undefined {
  if (nightAt(run.body.x) !== OTHERWAY.night || WORDED.includes(chosen.split('.')[0] as ObstacleId)) return undefined;
  const lines = ['otherway.1', 'otherway.2', 'otherway.3'], fresh = lines.filter(id => !seen.includes(id));
  return fresh.length === lines.length || run.seed % 4 === 0 ? (fresh.length ? fresh : lines)[run.seed % (fresh.length || lines.length)] : undefined;
}
function chooseExcuse(run: Run, s: Session, q: Live): string {
  const seen = s.progress.excuses, x = run.body.x;
  const trick = run.street.at(x).zones.filter(z => x >= z.from && x <= z.to).flatMap(z => z.ids).find(id => EXCUSED.includes(id));
  const special = run.body.slipped ? 'slipped' : trick;
  if (special && (!seen.includes(special) || s.random() < FALL.excuseAgain)) return special;
  const blamed = run.blame && run.t - run.blame.t < NEW.blames && HARMLESS.includes(q.id) === false ? run.blame.id : undefined; // one of the further things had just done something to him: it was that
  const id = run.t - run.tripped < GAP.stumbled ? 'kerb' : still(run) ?? blamed ?? q.id; // it was really the kerb
  const lines = WORDED.includes(id) ? [`${id}.1`, `${id}.2`, `${id}.3`] : [`${id}.1`, `${id}.2`], fresh = lines.filter(id => !seen.includes(id));
  return pickOne(s.random, fresh.length ? fresh : lines);
}

/** After the freeze he comes down, or out of the picture. */
export function stepFallen(run: Run, s: Session): void {
  const f = run.fallen!, was = f.t, b = run.body, floor = f.kind === 'out' ? -FALL.deep : 0, stays = f.kind === 'out' ? NEARLY.looks : FALL.freeze; // over nothing: he looks down, he looks at us, and then he goes
  f.t += STEP;
  if (was < FALL.again && f.t >= FALL.again && !s.goes && s.progress.excuses.length === 1) run.thumb = { x: b.x, xEnd: b.x }; // after the first fall ever: a thumb that says "again"
  if (f.t < stays || b.y <= floor) return;
  f.vy -= HIC.gravity * STEP;
  b.y = Math.max(floor, b.y + f.vy * STEP); b.vy = f.vy;
}
/** Seconds that a person needs for a sentence of so many letters, from the moment the pencil begins it. */
export const readingTime = (letters: number): number => clamp(SLIP.finds + letters / SLIP.letters, SLIP.least, SLIP.most);
/**
 * The next walk begins. If the excuse has not been there for as long as reading it takes, it comes along on a slip of paper: the thumb that was a moment too late for the jump
 * is the same thumb that starts again at once, and the excuse is why falling is worth it. Read or not, the walk begins when the thumb says so.
 */
export function carried(run: Run, { letters }: Session): Run['slip'] {
  const excuse = run.fallen && run.texts.find(t => t.style === 'excuse' && t.key.startsWith('fall.'));
  if (!excuse) return undefined;
  const need = readingTime(letters?.(excuse.key) ?? SLIP.plain);
  return excuse.t < need ? { key: excuse.key, stays: clamp(need, ...SLIP.stays) } : undefined; // t: seconds since he began to write it. Over nothing he writes when he has landed
}
export const asleep = (run: Run): number => (run.fallen ? Math.max(0, run.fallen.t - FALL.lock - FALL.sleep) : 0);
