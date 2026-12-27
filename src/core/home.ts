// Section 16: does he ever get home? Yes. Everything here is about time; what it looks like is in src/art/home.ts, what it sounds like in src/audio/home.ts.
//
// It begins at the door like every other visit. From `homing` on this hold cannot slip. When the key is there he stands and holds his breath for as long as the finger is down.
// Letting go lets him in.
import type { GameView } from '../contract';
import { lerp, smooth } from './physics';
import type { Run, Session } from './run';
import { HOME, HOUSE, STEP } from './tuning';
import { keyMetres } from './visit';
import { endOfGo, remembered } from './memory';
import { comeOut } from './step';
import { bank } from './ending';
import { comeHome, sitDown } from './chalk';

export interface AtHome { phase: 'lock' | 'in' | 'dark' | 'hic' | 'out'; t: number; held: number; again: boolean } // again: not for the first time

/** Is he on his way in, or in? Then nothing may come between: no pause, no buttons. */
export const homeward = (run: Run): boolean => !!run.home || !!run.visit?.homing;

/** The last ten centimetres are the longest. */
export const homingSpeed = (near: number): number => lerp(HOME.last, HOUSE.creep, smooth((near - HOME.slowAt) / (HOME.slowFrom - HOME.slowAt)));

/** Before each step of a visit: is this the hold that does not slip? */
export function trust(run: Run, s: Session): void {
  const v = run.visit, b = run.body;
  if (!v || v.since !== undefined || v.wrong !== undefined || v.homing || run.tonight === 'swapped') return;
  const near = keyMetres(v, b.x);
  if (near > HOUSE.due) return;
  v.touched ??= b.holding ? b.hold : Infinity; // so long before it was due
  if (!b.holding || b.flying) return;
  if (run.justYou ? v.touched <= HOME.early + STEP / 2 : run.shoes && near <= HOME.within && b.hold + STEP >= b.limit) {
    v.homing = true; v.gag = 'overRoof'; b.limit = Infinity; run.rare = undefined;
    run.full = run.still = true; // nothing more to say about it
    s.emit({ type: 'homing' });
  }
}

/** After each step: is the key in the lock? */
export function reach(run: Run, s: Session): void {
  const v = run.visit, b = run.body;
  if (!v?.homing || run.home || keyMetres(v, b.x) > 0) return;
  b.x = run.wasX = v.door - HOUSE.keyAhead; run.wasStride = run.stride;
  run.home = { phase: 'lock', t: 0, held: 0, again: run.shoes };
  run.texts = []; run.nears = []; run.lids = []; run.hatOff = 0; run.stumble = 0;
  s.emit({ type: 'lock' });
}

/** He lets go. Nothing comes out. */
export function letIn(run: Run, s: Session): void {
  const h = run.home!;
  if (h.phase !== 'lock') return;
  h.held = h.t; enter(run, 'in');
  s.progress.home++; bank(run, s.progress); // from now on he has been home, whatever happens to the phone
  if (h.again) { s.progress.walks++; endOfGo(run, s); sitDown(s, Math.floor(run.body.x)); comeHome(s.progress); } // this go ends here, and not on the pavement
  s.emit({ type: 'homeIn' });
}
function enter(run: Run, phase: AtHome['phase']): void { run.home!.phase = phase; run.home!.t = 0; }

/** May a touch do anything? Not while the street is still going to sleep. */
export const rested = ({ phase, t }: AtHome): boolean => phase === 'hic' || (phase === 'dark' && t >= HOME.touch);
/** Somebody has to put the bin out. */
export function putBinOut(run: Run): void { enter(run, 'out'); }

export function stepHome(run: Run, s: Session): void {
  const h = run.home!, b = run.body;
  run.t += STEP; h.t += STEP; run.wasX = b.x; run.wasStride = run.stride;
  if (h.phase === 'lock') b.hold += STEP;
  for (const q of run.live) { q.t += STEP; q.wasX = q.x; q.wasY = q.y; }
  if (h.phase === 'in' && h.t >= HOME.in) enter(run, 'dark');
  else if (h.phase === 'dark' && h.t >= HOME.dark) { enter(run, 'hic'); s.emit({ type: 'homeHic' }); }
  else if (h.phase === 'out' && h.t >= HOME.out) backOnTheStreet(run, s);
}

/** The door has fallen shut. He looks at his hand. */
function backOnTheStreet(run: Run, s: Session): void {
  const v = run.visit!;
  run.home = undefined; run.shoes = true; run.justYou = false; run.bagAt = v.door;
  run.remembers = remembered(s.progress);
  v.homing = false; v.home = true;
  comeOut(run, s, { how: 'own', height: 0 });
}

/** The app was left while he was on his way in: he does the rest by himself, and waits at the lock for somebody to let go. */
export function forgotten(run: Run): void {
  run.finger = false;
  if (run.visit?.homing) run.visit.spared = true;
}

/** What the drawing needs while it directs everything. */
export function staged(run: Run, v: GameView): GameView {
  const { home, visit } = run;
  if (visit?.homing) { v.hik.homing = true; v.hik.big = undefined; v.hik.strain = 0; v.hik.holdLimit = Math.max(2, v.hik.hold + 1); v.marks = v.marks.filter(m => m.kind === 'coneX'); }
  if (!home) return v;
  const house = v.house!;
  return {
    ...v, home: { phase: home.phase, t: home.t, held: home.held }, marks: [], texts: [], nears: [], lids: [], coming: [], rare: undefined, wished: undefined,
    hik: { ...v.hik, holding: home.phase === 'lock', hold: home.phase === 'lock' ? v.hik.hold : 0 },
    house: { ...house, gag: 'overRoof', phase: 'approach', p: 1, keyCm: 0, bag: home.phase === 'out' && home.t >= HOME.bag ? true : undefined },
  };
}
