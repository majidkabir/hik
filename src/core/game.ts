// One walk home after another. createGame is all that the app and the tests see of the simulation.
import type { GameEvent, GameView, PlaceId, TrickId } from '../contract';
import { createBody, fly, press, release } from './body';
import { camera } from './camera';
import { createRandom, nextSeed } from './random';
import { createProgress, say, type Progress, type Run, type Session } from './run';
import { bank } from './ending';
import { createStreet, type Street, type StreetOptions } from './street';
import { AGAIN, DROP, FALL, FIRST, GAP, HIC, LATER, ROW, TEXT } from './tuning';
import { viewOf } from './view';
import { nextGag, startAtGate } from './visit';
import { comeOut, step } from './step';

export interface GameOptions {
  seed: number;
  firstRun?: boolean;
  save?: Progress;
  /** For testing: start further on, or with one trick everywhere. */
  dist?: number; trick?: TrickId;
  /** For testing: as for somebody who knows the way, or has found out about lids. Otherwise the save says so. */
  later?: boolean; rows?: boolean; opens?: PlaceId;
}
export interface Game {
  press(): void;
  release(): void;
  step(): void;                     // one fixed step of STEP seconds
  view(part?: number): GameView;    // part: 0..1 between the last step and this one
  drainEvents(): GameEvent[];
  restart(): void;
  bank(): void;                     // keep the distance so far, for when the game may be closed
  readonly over: boolean;           // he has fallen and a touch will start again
  readonly progress: Progress;
  readonly run: Run;                // everything, for the bot and the tests
}

export function createGame(o: GameOptions): Game {
  let events: GameEvent[] = [], first = o.firstRun ?? false;
  const s: Session = { progress: o.save ?? createProgress(), random: createRandom(o.seed ^ 0x51f15e), emit: e => { events.push(e); }, gags: [], known: new Set(), taught: false, goes: 0 };
  const { trick, later, rows, opens } = o, test = { trick, later, rows, opens };
  let run = o.dist === undefined ? launch(s, o.seed, { firstRun: first, ...test }) : begin(s, o.seed, { ...test, start: o.dist });

  function restart(): void {
    const { finger } = run;
    s.goes++;
    run = begin(s, nextSeed(run.seed), again());
    s.emit({ type: 'restart' });
    if (finger) { hold(); run.dropping = true; } // the finger that says "again" already holds, if it stays
  }
  const again = (): Start => {
    if (s.progress.firstDone) first = false;
    return { ...test, firstRun: first, start: o.dist, again: !first && !o.dist };
  };
  /** Where the next go will begin, once this one is over, so that it can be drawn while he sits there. */
  function next(): GameView['after'] {
    if (!run.fallen) return undefined;
    if (run.after) return run.after;
    const { place, night } = streetFor(s, nextSeed(run.seed), again()).spot(o.dist ?? 0);
    return run.after = { place, night };
  }
  function hold(): void {
    run.finger = run.touched = true;
    if (!press(run.body)) return;
    if (run.visit && run.visit.since === undefined) run.body.limit = HIC.limit; // at the door water does not help
    run.full = run.still = false;
    s.emit({ type: 'holdStart' });
  }
  return {
    press() {
      if (!run.fallen) { hold(); return; }
      run.finger = true;
      if (run.fallen.t >= FALL.lock) restart(); else run.eager = true;
    },
    release() {
      run.finger = false;
      if (run.fallen) return;
      if (run.dropping) { run.body.holding = false; run.dropping = false; return; } // it was only a tap to start again
      if (run.body.holding && run.body.hold >= FIRST.taught) s.taught = true;
      const hic = release(run.body);
      if (hic) comeOut(run, s, hic);
    },
    step() {
      step(run, s);
      if (run.eager && run.fallen!.t >= FALL.lock) restart();
    },
    bank() { bank(run, s.progress); },
    view: (part = 1) => ({ ...viewOf(run, s.progress, part), after: next() }),
    drainEvents() { const list = events; events = []; return list; },
    restart,
    get over() { return !!run.fallen && run.fallen.t >= FALL.lock; },
    get progress() { return s.progress; },
    get run() { return run; },
  };
}

/** The app is opened: he is at his own gate, and the name is on the pavement. */
function launch(s: Session, seed: number, o: StreetOptions): Run {
  const run = begin(s, seed, { ...o, opens: o.opens ?? 1 }); // his own gate is in Our street
  run.body = createBody(FIRST.start); run.wasX = FIRST.start; run.wasY = 0; run.touched = false;
  startAtGate(run, s);
  ({ left: run.wasLeft, width: run.wasWidth } = camera(run));
  run.texts = run.texts.filter(t => t.style !== 'place');
  say(run, 'title', 'title', FIRST.start + TEXT.title);
  say(run, 'place', `place${run.place}`, TEXT.place);
  return run;
}

type Start = StreetOptions & { start?: number };
/** The street of a go. What he has learnt so far decides what is on it. */
function streetFor({ progress: { walks, lids }, began }: Session, seed: number, o: Start): Street {
  return createStreet(seed, { ...o, later: o.later ?? (!o.firstRun && o.start === undefined && walks >= LATER.goes), rows: o.rows ?? lids >= ROW.lids, notFirst: began });
}
/** He drops in from above, as if he came over the roof. */
function begin(s: Session, seed: number, o: Start): Run {
  const { firstRun: first = false, start = 0 } = o, { best } = s.progress, street = streetFor(s, seed, o);
  const { place, night, door } = street.spot(start), x = start - DROP.time * street.speed(start);
  const run: Run = {
    t: 0, seed, street, body: createBody(x), wasX: x, wasY: DROP.high, wasLeft: 0, wasWidth: 0, wasStride: 0, live: [], seen: new Set(), snacks: [], texts: [],
    finger: false, stride: 0, full: false, still: false, sandwich: false, safe: 0, clear: 0, hatOff: 0, stumble: 0, tripped: -9, chain: 0, bestChain: 0, lids: [], hats: 0,
    first, touched: true, rounds: 0, mercy: first ? FIRST.mistakes : 0,
    gag: nextGag(s), lastGag: s.progress.notes[s.progress.notes.length - 1] ?? 'overRoof', nears: [], eager: false, dropping: false, bestWas: best, passedBest: best <= start, place, night, tricks: [],
  };
  s.began = [place, street.spot(door).place];
  ({ left: run.wasLeft, width: run.wasWidth } = camera(run));
  fly(run.body, DROP.high, 0, 2 * DROP.high / DROP.time ** 2, DROP.time);
  say(run, 'place', `place${run.place}`, start + TEXT.firstPlace);
  if (o.again) run.body.head = AGAIN.head;
  if (best > start + TEXT.stays) say(run, 'record', 'recordLine', best);
  if (start > 0) for (const t of [...street.at(start).things, ...street.at(start).treats]) if (t.x < start + GAP.beforeDoor) run.seen.add(t.key);
  return run;
}
