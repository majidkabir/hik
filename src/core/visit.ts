// Section 4: the gate, the key, the number that gets smaller, and the way past the house.
import type { GagId } from '../contract';
import { GAGS } from '../content/gags';
import { fly, forget, type Hic } from './body';
import { lerp } from './physics';
import { pickOne } from './random';
import { say, type Run, type Session, type Visit } from './run';
import { FIRST, GAG_ORDER, HIC, HOUSE, STEP, TEXT } from './tuning';

export const gateOf = (door: number): number => door - HOUSE.gate;
/** Where he stands when the key is a metre from the lock. The doormat. */
export const doormatOf = (door: number): number => door - HOUSE.due - HOUSE.keyAhead;
export const keyMetres = (v: Visit, x: number): number => v.door - x - HOUSE.keyAhead;
export const passing = (v?: Visit): boolean => v?.since !== undefined && !v.landed;

export function arrive(run: Run, s: Session, door: number): void {
  run.visit = { door, gag: run.gag, from: run.body.x, hicAt: 0 };
  run.body.afters = 0;
  run.body.limit = HIC.limit; // nerves: water does not help here
  s.emit({ type: 'gate' });
}
export function startAtGate(run: Run, s: Session): void {
  arrive(run, s, FIRST.door);
  run.visit!.walk = (doormatOf(FIRST.door) - FIRST.start) / FIRST.due;
}

/** Unseen ways to miss come first, in order; after that all of them, shuffled. */
export function nextGag(s: Session): GagId {
  const fresh = GAG_ORDER.find(id => !s.progress.notes.includes(id));
  if (fresh) return fresh;
  const last = s.progress.notes[s.progress.notes.length - 1];
  if (!s.gags.length) s.gags = [...GAG_ORDER];
  const choice = s.gags.length > 1 ? s.gags.filter(id => id !== last) : s.gags, gag = pickOne(s.random, choice);
  s.gags = s.gags.filter(id => id !== gag);
  return gag;
}

/** Speed at the door: he walks to the doormat, then creeps for as long as he can hold it. */
export function visitSpeed(v: Visit, x: number, walking: number): number {
  if (passing(v)) return (v.door + HOUSE.landing - v.hicAt) / HOUSE.flight;
  if (v.since !== undefined) return walking;
  return keyMetres(v, x) > HOUSE.due ? v.walk ?? walking : HOUSE.creep;
}

/** Returns his own hic when it is due: the moment the key is a metre away and nobody holds it in. */
export function stepVisit(run: Run, s: Session): Hic | undefined {
  const v = run.visit!, b = run.body;
  if (v.since === undefined) return keyMetres(v, b.x) <= HOUSE.due && !b.holding && !b.flying ? { how: 'own', height: 0 } : undefined;
  const was = v.since;
  v.since += STEP;
  if (was < HOUSE.turn && v.since >= HOUSE.turn) s.emit({ type: 'gag', id: v.gag, phase: 'tag' });
  return undefined;
}

/** The hic at the door. However it came out, he goes past the house. */
export function missDoor(run: Run, s: Session, hic: Hic): void {
  const v = run.visit!, b = run.body, p = s.progress, gag = GAGS[v.gag], counts = run.touched || run.rounds === 0;
  v.since = 0; v.hicAt = b.x;
  if (hic.how !== 'slip') {
    v.cm = Math.max(HOUSE.bestCm, Math.round((hic.how === 'own' ? HOUSE.due : keyMetres(v, b.x)) * 100));
    s.emit({ type: 'measure', cm: v.cm });
  }
  const high = gag.path === 'over' ? HOUSE.high : gag.path === 'through' ? HOUSE.through : 0, T = HOUSE.flight;
  fly(b, 0, 4 * high / T, 8 * high / T ** 2, T);
  forget(b); b.sinceHic = 0;
  if (counts) {
    p.missed++;
    p.notes = [...p.notes.filter(id => id !== v.gag), v.gag]; // the newest is always last
  }
  run.lastGag = v.gag; run.gag = run.touched ? nextGag(s) : pickOne(s.random, GAG_ORDER.filter(id => id !== v.gag));
  s.emit({ type: 'hic', power: 1, how: 'house' });
  s.emit({ type: 'gag', id: v.gag, phase: 'turn' });
  const x = v.door + HOUSE.landing + TEXT.measure;
  if (v.cm !== undefined) {
    const near = v.cm <= 100, key = near ? gag.measured : 'fromDoorM';
    say(run, 'measure', key, x, { n: near ? v.cm : Math.round(v.cm / 100) });
    if (near && run.touched && v.cm < (p.closest ?? Infinity)) {
      if (p.closest !== undefined) say(run, 'measure', 'newClosest', x);
      p.closest = v.cm;
    }
    if (v.cm <= HOUSE.sandwichCm) {
      const [dx, y] = HOUSE.sandwichFrom;
      run.snacks.push({ key: -p.missed, id: 'sandwich', x: v.door + dx, y, t: 0, taken: 0 });
    }
  } else say(run, 'measure', 'slipped', x);
  say(run, 'note', `miss.${v.gag}`, v.door + HOUSE.landing + TEXT.note);
}

/** The sandwich leaves the window and meets him on his way over. */
export function dropSandwich(run: Run): void {
  const v = run.visit, snack = run.snacks.find(q => q.id === 'sandwich' && !q.taken);
  if (!snack || !v || v.since === undefined) return;
  const k = Math.min(1, v.since / (HOUSE.flight * HOUSE.sandwichAt)), [dx, y] = HOUSE.sandwichFrom;
  snack.x = lerp(v.door + dx, run.body.x, k ** 2); snack.y = lerp(y, run.body.y + 0.5, k ** 2);
}
