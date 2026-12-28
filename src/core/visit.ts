// Section 4: the gate, the key, the number that gets smaller, and the way past the house.
import type { GagId } from '../contract';
import { GAGS } from '../content/gags';
import { square } from './exact';
import { fly, forget, type Hic } from './body';
import { homingSpeed } from './home';
import { atHerDoor, climbOf, sandwichAt } from './wishes';
import { lerp } from './physics';
import { pickOne } from './random';
import { say, type Run, type Session, type Visit } from './run';
import { FIRST, GAG_ORDER, HIC, HOME, HOUSE, STEP, WRONG } from './tuning';

export const gateOf = (door: number): number => door - HOUSE.gate;
/** Where he stands when the key is a metre from the lock. The doormat. */
export const doormatOf = (door: number): number => door - HOUSE.due - HOUSE.keyAhead;
export const keyMetres = (v: Visit, x: number): number => v.door - x - HOUSE.keyAhead;
/** The door that is not his: in the evening without hiccups. */
export const isWrong = (run: Run, door: number): boolean => run.tonight === 'none' && door === WRONG.door;
export const passing = (v?: Visit): boolean => v?.since !== undefined && !v.landed;

export function arrive(run: Run, s: Session, door: number): void {
  run.visit = { door, gag: run.justYou ? 'overRoof' : run.gag, from: run.body.x, hicAt: 0, climb: climbOf(run.doors) };
  if (!run.first && run.touched) run.mercy = 0; // from here on he is himself again
  run.body.afters = 0; run.body.gum = run.body.late = run.body.lateHic = undefined;
  run.body.limit = HIC.limit; // nerves: water does not help here
  if (isWrong(run, door)) { run.visit.wrong = -STEP; return; } // he does not even get nervous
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
  if (v.wrong !== undefined) return keyMetres(v, x) > 0 ? walking : 0;
  if (v.homing) return homingSpeed(keyMetres(v, x));
  return keyMetres(v, x) > HOUSE.due ? v.walk ?? walking : HOUSE.creep;
}

/** Returns his own hic when it is due: the moment the key is a metre away and nobody holds it in. */
export function stepVisit(run: Run, s: Session): Hic | undefined {
  const v = run.visit!, b = run.body;
  if (v.wrong !== undefined && keyMetres(v, b.x) <= 0) {
    v.wrong += STEP;
    if (v.since === undefined) { if (v.wrong < WRONG.hic) return undefined; b.cured = 0; return { how: 'own', height: HIC.low }; }
  } else if (v.wrong !== undefined) return undefined;
  if (v.since === undefined) return keyMetres(v, b.x) <= HOUSE.due && !b.holding && !b.flying ? { how: 'own', height: 0 } : undefined;
  const was = v.since;
  v.since += STEP;
  if (v.wrong === undefined && was < HOUSE.turn && v.since >= HOUSE.turn) s.emit({ type: 'gag', id: v.gag, phase: 'tag' });
  return undefined;
}

/** The hic at the door. However it came out, he goes past the house. */
export function missDoor(run: Run, s: Session, hic: Hic): void {
  const v = run.visit!, b = run.body, p = s.progress, counts = run.touched || run.rounds === 0;
  v.since = 0; v.hicAt = b.x; v.homing = false;
  if (v.wrong !== undefined) { fly(b, 0, 4 * HOUSE.high / HOUSE.flight, 8 * HOUSE.high / square(HOUSE.flight), HOUSE.flight); b.sinceHic = 0; s.emit({ type: 'hic', power: 1, how: 'own' }); return; } // there they are
  if (run.justYou) v.gag = pickOne(s.random, HOME.plain.filter(id => id !== run.lastGag)); // she stood there as always; what comes now need not be the same every time
  if (hic.how !== 'slip' && !v.home) {
    v.cm = Math.max(HOUSE.bestCm, Math.round((hic.how === 'own' ? HOUSE.due : keyMetres(v, b.x)) * 100));
    s.emit({ type: 'measure', cm: v.cm });
  }
  const gag = GAGS[v.gag], high = gag.path === 'over' ? HOUSE.high : gag.path === 'through' ? HOUSE.through : 0, T = HOUSE.flight;
  fly(b, 0, 4 * high / T, 8 * high / square(T), T);
  forget(b); b.sinceHic = 0; run.chain = 0; b.head = run.street.head;
  if (counts) {
    if (s.taught && v.door > 0) p.firstDone = true; // he has seen how it goes
    p.missed++;
    p.notes = [...p.notes.filter(id => id !== v.gag), v.gag]; // the newest is always last
  }
  run.lastGag = v.gag; run.gag = run.touched ? nextGag(s) : pickOne(s.random, GAG_ORDER.filter(id => id !== v.gag));
  s.emit({ type: 'hic', power: 1, how: 'house' });
  s.emit({ type: 'gag', id: v.gag, phase: 'turn' });
  if (v.cm !== undefined && v.cm <= sandwichAt(run.doors)) {
    const [dx, y] = HOUSE.sandwichFrom;
    run.snacks.push({ key: -1 - run.snacks.length, id: 'sandwich', x: v.door + dx, y, wasX: v.door + dx, wasY: y, t: 0, taken: 0 });
  }
  atHerDoor(run, s, v, keyMetres(v, v.hicAt));
  if (v.cm === undefined || v.cm > 100 || !run.touched) return;
  v.before = p.closest;
  p.closest = Math.min(v.cm, p.closest ?? Infinity);
}

/** He is down. The number is written on the pavement, the house answers, and a sandwich may be on its way since the hic. */
export function land(run: Run): void {
  const v = run.visit!, x = run.body.x - HOUSE.landing;
  run.texts = run.texts.filter(t => t.style !== 'title');
  if (v.wrong !== undefined) return;
  if (v.home) { /* there is nothing to measure */ }
  else if (v.cm === undefined) say(run, 'measure', 'slipped', x);
  else if (v.cm > 100) say(run, 'measure', 'fromDoorM', x, { n: Math.round(v.cm / 100) });
  else say(run, 'measure', GAGS[v.gag].measured, x, { n: v.cm });
  if (v.before !== undefined && v.cm! < v.before) say(run, 'measure', 'newClosest', x);
  else if (v.before !== undefined && v.cm! > v.before && v.cm! <= v.before + HOUSE.narrowly) say(run, 'measure', 'closest', x, { n: v.before }); // so close to it
  run.texts.push({ style: 'note', key: `miss.${v.gag}`, x, t: 0, stay: 0, still: 0 });
}

/** The sandwich leaves the window and meets him on his way over. */
export function dropSandwich(run: Run): void {
  const v = run.visit, snack = run.snacks.find(q => q.id === 'sandwich' && !q.taken);
  if (!snack || !v || v.since === undefined) return;
  const k = Math.min(1, v.since / (HOUSE.flight * HOUSE.sandwichAt)), [dx, y] = HOUSE.sandwichFrom;
  snack.x = lerp(v.door + dx, run.body.x, square(k)); snack.y = lerp(y, run.body.y + 0.5, square(k));
}
