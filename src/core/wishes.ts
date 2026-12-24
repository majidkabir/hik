// Section 15: her list. What is on it, when a wish comes true, and what takes its place.
import type { GameEvent, GameView, WishId } from '../contract';
import { WISHES, wishOf, type Fetch } from '../content/wishes';
import type { Progress, Run, Session, Visit } from './run';
import { sinceDoor } from './camera';
import { endOfGo } from './memory';
import { BODY, CLIMB, CONE, HOUSE, STEP, WISH } from './tuning';

type Slip = NonNullable<GameView['wishes']>;
/** What one go has done about her list so far. */
export interface Errand {
  list: WishId[];                   // on the list when it began. Only these can come true
  done: WishId[]; waiting: WishId[]; // come true in this go; still to be crossed out on the pavement
  slip?: Slip;                      // what hangs there after the fall
  hicAt?: number;                   // the last one, on the clock of the run
  alone: { x: number; n: number };  // where the last touch was, and how many things since
  sleepers: Set<number>; behind: Set<number>; // hammocks he has come past; everything he has come past
  hics: number; waves: Record<number, number>; caught: Map<number, { from: number; popped: boolean }>; // his hics so far; how many cones each has set off; which of them each cone caught
}
export const createErrand = (p: Progress, x: number): Errand => ({ list: wanted(p), done: [], waiting: [], alone: { x, n: 0 }, sleepers: new Set(), behind: new Set(), hics: 0, waves: {}, caught: new Map() });

// ---------- the list ----------
/** The first three hang on the fridge. Behind them, those that she has let go for now. The number: goes with it. */
export type List = [id: WishId, goes: number][];

/** Enough has come true, and he has not been home yet. */
export const isJustYou = (p: Progress): boolean => p.wishes.length >= WISH.enough && !p.home;
export const wanted = (p: Progress): WishId[] => (isJustYou(p) ? ['justYou'] : p.list.slice(0, WISH.shown).map(([id]) => id));
export const readyFor = (p: Progress): number => WISH.ready.filter(n => p.wishes.length >= n).length;
/** What he may find on the street in this go. */
export const toFetch = (p: Progress): Fetch[] => wanted(p).flatMap(id => wishOf(id)?.fetch ?? []);

/** Whatever has come true is taken down, and what has hung there too long makes room for something else. A new one is written now and then; `all`: the first three at once. Returns what she let go. */
export function refill(p: Progress, all = false): WishId[] {
  const isDone = (id: WishId): boolean => p.wishes.includes(id), kind = (id: WishId): string => wishOf(id)!.kind, letGo: WishId[] = [];
  const slots: (List[number] | undefined)[] = Array.from({ length: WISH.shown }, (_, i) => p.list[i]);
  let back = p.list.slice(WISH.shown).filter(([id]) => !isDone(id));
  for (const [i, was] of slots.entries()) {
    const tired = !!was && !isDone(was[0]);
    if (tired && was[1] < WISH.patience) continue;
    const others = slots.flatMap((q, j) => (q && j !== i && !isDone(q[0]) ? [kind(q[0])] : []));
    const fresh = WISHES.map(w => w.id).filter(id => !isDone(id) && ![...slots, ...back].some(q => q?.[0] === id)), old = back.map(([id]) => id);
    const left = slots.some((q, j) => q && j !== i && !isDone(q[0])), long = !tired && !all && !left && p.wishes.length >= WISH.eager ? WISH.long.find(id => fresh.includes(id)) : undefined;
    const next = long ?? [fresh, old].map(line => line.find(id => !others.includes(kind(id))) ?? line[0]).find(id => id);
    if (!long && !tired && !all && p.thought < (p.wishes.length < WISH.eager ? 0 : left ? WISH.every : WISH.atLeast)) { slots[i] = undefined; continue; }
    if (!long) p.thought = 0;
    if (!next) { slots[i] = tired ? [was[0], 0] : undefined; continue; }
    back = back.filter(([id]) => id !== next);
    if (tired) { back.push([was[0], 0]); letGo.push(was[0]); }
    slots[i] = [next, 0];
  }
  p.list = [...slots.filter(q => !!q), ...back];
  return letGo;
}

/** The end of a go: one more for each that did not come true, and the slip that she hangs up. */
export function tally(run: Run, s: Session): void {
  const p = s.progress, { list, done } = run.errand;
  if (!p.firstDone) return;
  if (!list.includes('justYou')) for (const q of p.list.slice(0, WISH.shown)) if (list.includes(q[0]) && !done.includes(q[0])) q[1]++;
  p.thought++;
  const gone = refill(p, list.includes('justYou') && p.home > 0), now = wanted(p);
  if (now[0] === 'justYou' && list[0] !== 'justYou') run.errand.slip = [...done.map(id => ({ id, done: true })), { id: 'justYou', fresh: true }]; // nothing else
  else run.errand.slip = [
    ...(list[0] === 'justYou' && now[0] !== 'justYou' ? [] : list.map(id => (gone.includes(id) ? { id: 'neverMind' as const } : { id, done: done.includes(id) || undefined }))),
    ...now.filter(id => !list.includes(id)).map(id => ({ id, fresh: true })),
  ];
  s.emit({ type: 'wishes', ids: run.errand.slip.flatMap(q => (q.fresh ? [q.id as WishId] : [])) });
}

// ---------- when they come true ----------
function comesTrue(run: Run, s: Session, id: WishId): void {
  const { errand: e } = run;
  if (!e.list.includes(id) || e.done.includes(id) || !s.progress.firstDone || !run.touched) return;
  e.done.push(id); e.waiting.push(id); s.progress.wishes.push(id);
  s.emit({ type: 'wish', id });
}

/** Everything that happens is told to her, too. */
export function attend(run: Run, s: Session, e: GameEvent): void {
  const { errand } = run, m = s.progress.memory, yes = (id: WishId): void => comesTrue(run, s, id);
  switch (e.type) {
    case 'holdStart': errand.alone = { x: run.body.x, n: 0 }; break;
    case 'hic':
      if (e.how === 'cone') break;
      errand.hics++; errand.hicAt = run.t;
      if (e.big && e.how === 'let') yes('loud');
      break;
    case 'bounce':
      if (e.id === 'bin') yes('lid');
      if (e.id === 'hammock') yes('hammock');
      if (e.n >= WISH.three) yes('three');
      if (e.n >= WISH.five) yes('five');
      break;
    case 'startle': m.startled++; yes('lamp'); break;
    case 'nearly': if (e.id === 'waltz') yes('dance'); if (e.id === 'look') yes('nothing'); break;
    case 'near': if (e.cm !== undefined && e.cm <= WISH.near) yes('near'); break;
    case 'bikeFall': if (e.i === 0 && run.live.some(q => q.id === 'bikes' && q.caught !== undefined && q.caught < 3 * STEP && q.x - run.body.x - BODY.half > WISH.away - 0.1)) yes('bikes'); break;
    case 'fall': endOfGo(run, s); break;
    case 'hatOn': if (e.n >= WISH.hats) m.threeHats = true; break;
    default: break;
  }
}

/** Once a step, for those that are about time and distance. */
export function stepErrand(run: Run, s: Session): void {
  const e = run.errand, b = run.body, yes = (id: WishId): void => comesTrue(run, s, id);
  if (!run.visit && run.street.at(b.x).door - b.x > HOUSE.behindFrom) run.ready = readyFor(s.progress); // while she is not looking
  if (e.hicAt !== undefined && run.t - e.hicAt >= WISH.quiet) yes('quiet');
  for (const q of run.live) {
    if (q.passed && !e.behind.has(q.key)) {
      e.behind.add(q.key);
      if (q.id !== 'kerb' && !q.away) e.alone.n++;
      if (q.id === 'hammock' && !q.away && !q.word) { e.sleepers.add(q.key); if (e.sleepers.size >= WISH.sleeps) yes('preben'); }
    }
    if (q.id === 'cone') wave(run, q, yes);
  }
  if (b.holding) e.alone = { x: b.x, n: 0 };
  if (b.x - e.alone.x >= WISH.alone.metres && e.alone.n >= WISH.alone.things) yes('alone');
  if (run.wished && (run.wished.t += STEP) >= WISH.shows) run.wished = undefined;
  if (!run.wished && e.waiting.length && (!run.visit || (run.visit.landed && sinceDoor(run.visit) > WISH.after))) run.wished = { id: e.waiting.shift()!, t: 0 };
}

/** One of his, and it goes through the whole family. A cone that catches it in the step in which he hics has it from him, else from its neighbour. */
function wave(run: Run, q: Run['live'][number], yes: (id: WishId) => void): void {
  const { caught, hics, waves } = run.errand, has = caught.get(q.key);
  if (q.caught === undefined) { if (has?.popped) caught.delete(q.key); return; }
  if (!has || (has.popped && q.caught < CONE.puff)) {
    const neighbour = [...run.live].reverse().find(n => n.id === 'cone' && n.x < q.x && caught.get(n.key)?.popped), his = run.body.sinceHic < 2 * STEP;
    caught.set(q.key, { from: his || !neighbour ? hics : caught.get(neighbour.key)!.from, popped: false });
    return;
  }
  if (has.popped || q.caught < CONE.puff) return;
  has.popped = true;
  const n = waves[has.from] = (waves[has.from] ?? 0) + 1;
  if (n >= WISH.wave) yes('wave');
}

// ---------- at the door ----------
/** Every door of a go asks more. 1 to 5. */
export const climbOf = (doors: number): number => Math.min(CLIMB.sandwich.length, doors + 1);
export const sandwichAt = (doors: number): number => CLIMB.sandwich[climbOf(doors) - 1]!;

/** He has missed her again. `near`: metres from the key to the lock; `cm`: if that was a measurement. */
export function atHerDoor(run: Run, s: Session, v: Visit, near: number): void {
  const yes = (id: WishId): void => comesTrue(run, s, id), cm = v.cm ?? Infinity, before = run.lastCm;
  if (v.home) { run.lastCm = Infinity; run.doors++; return; }
  if (cm <= WISH.closer) yes('closer');
  if (cm <= WISH.sandwich) yes('sandwich');
  if (cm <= WISH.eleven) yes('eleven');
  if (cm <= WISH.sandwich && before <= WISH.sandwich) { yes('two'); run.claps = { door: v.door, at: run.t + HOUSE.flight }; }
  if (run.hats >= 1) yes('hat');
  if (run.hats >= WISH.hats) yes('hats3');
  if (run.carry && near <= WISH.handed) {
    const { carry } = run;
    run.took = { id: carry, door: v.door, at: run.t }; run.carry = undefined;
    for (const w of WISHES) if (w.fetch?.id === carry) yes(w.id);
  }
  run.lastCm = cm; if (v.door > 0) run.doors++;
}

// ---------- what can be seen of it ----------
export function withHer(run: Run, p: Progress, v: GameView): GameView {
  const { fallen, visit, took, claps } = run, h = v.house;
  v.hik.shoes = run.shoes || undefined; v.hik.carry = run.carry;
  v.remembers = run.remembers;
  if (run.wished && !fallen) v.wished = { ...run.wished };
  if (fallen && p.firstDone && run.errand.slip?.length) v.wishes = run.errand.slip as Slip;
  if (!h) return v;
  h.sock = run.shoes || undefined; h.ready = run.ready || undefined;
  if (v.nextDoor !== undefined) return v; // that is somebody else's
  h.climb = h.phase === 'done' && !visit ? climbOf(Math.max(0, run.doors - 1)) : fallen && h.phase === 'waiting' ? undefined : visit ? visit.climb : climbOf(run.doors);
  if (took?.door === h.x) h.took = { id: took.id, t: run.t - took.at };
  if (claps?.door === h.x && run.t >= claps.at) h.clap = run.t - claps.at;
  if (run.bagAt === h.x) h.bag = true;
  return v;
}
