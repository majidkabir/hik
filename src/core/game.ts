// One walk home after another. createGame is all that the app and the tests see of the simulation.
import type { GameEvent, GameView, LineEvent, ObstacleId, PlaceId, RareId, TonightId, TrickId } from '../contract';
import { tonightOf } from '../content/tonight';
import { square } from './exact';
import { draw } from './evening';
import { createBody, fly, press, release } from './body';
import { camera } from './camera';
import { between, createRandom, nextSeed } from './random';
import type { Deck } from './evening';
import { createProgress, MEETS, say, write, type Progress, type Run, type Session } from './run';
import { bank, carried } from './ending';
import { chalkUp } from './chalk';
import { createStreet, type Street, type StreetOptions } from './street';
import { AGAIN, CHALK, DROP, FALL, FIRST, GAP, HIC, KIND, KINDER, LATER, RARE, ROW, SIGHTS, SLIP, TEXT } from './tuning';
import { fateOf } from './rare';
import { viewOf } from './view';
import { nextGag, startAtGate } from './visit';
import { comeOut, step } from './step';
import { helpFor } from './first';
import { forgotten, homeward, letIn, putBinOut, reach, rested, staged, stepHome, trust } from './home';
import { remembered } from './memory';
import { createTold, note } from './told';
import { attend, createErrand, isJustYou, readyFor, refill, stepErrand, toFetch, wanted, withHer } from './wishes';

export interface GameOptions {
  seed: number;
  firstRun?: boolean;
  save?: Progress;
  /** For testing: start further on, or with one trick everywhere. */
  dist?: number; trick?: TrickId;
  /** For testing: the street is made from here on, and not from his door (with `dist`, far out, where the way there takes seconds to make). */
  begins?: number;
  /** For testing: as for somebody who knows the way, or has found out about lids. Otherwise the save says so. */
  later?: boolean; rows?: boolean; opens?: PlaceId; tonight?: TonightId; rare?: RareId;
  /** For testing: as if somebody had already got this far since the game was opened. */
  sitting?: number;
  /** How many letters the sentence with this key has in the language on the screen. From it the game works out whether an excuse could be read before the next walk began (SLIP in tuning.ts). Not given: 30 letters. The street never asks. */
  letters?: (key: string) => number;
}
export interface Game {
  press(): void;
  release(): void;
  step(): void;                     // one fixed step of STEP seconds
  view(part?: number): GameView;    // part: 0..1 between the last step and this one
  drainEvents(): GameEvent[];
  drainLines(): LineEvent[];        // version 1.3: he has walked over the chalk of an earlier walk. Apart from the others until `line` is one of GameEvent (contract.ts); nobody has to ask
  restart(): void;
  leave(): void;                    // the finger is gone, but nobody let go. Only on his way in
  bank(): void;                     // keep the distance so far, for when the game may be closed
  newSitting(): void;               // the game was put away for a long while: what comes now is another sitting, and its line starts again
  readonly homeward: boolean;       // he is on his way in, or in: nothing may come between
  readonly over: boolean;           // he has fallen and a touch will start again
  readonly progress: Progress;
  readonly run: Run;                // everything, for the bot and the tests
}

export function createGame(o: GameOptions): Game {
  let events: GameEvent[] = [], lines: LineEvent[] = [], first = o.firstRun ?? false;
  let begun = false;
  const s: Session = { progress: o.save ?? createProgress(), random: createRandom(o.seed ^ 0x51f15e), emit: e => { events.push(e); if (e.type === 'line') { lines = [...lines.slice(-7), e]; return; } if (begun) { attend(run, s, e); note(run, e); } }, gags: [], known: new Set(), taught: false, short: 0, ways: {}, lines: {}, goes: 0, sitting: o.sitting ?? 0, letters: o.letters };
  const { trick, later, rows, opens, tonight, rare, begins } = o, test = { trick, begins, later: later ?? (tonight || rare ? true : undefined), rows, opens, tonight, rare };
  refill(s.progress); // whatever came true just before the game was closed
  let run = o.dist === undefined && tonight !== 'none' ? launch(s, o.seed, { firstRun: first, ...test }) : begin(s, o.seed, { ...test, start: o.dist });
  begun = true;

  function restart(): void {
    const { finger } = run, slip = carried(run, s);
    s.goes++;
    run = begin(s, nextSeed(run.seed), again());
    run.slip = slip;
    s.emit({ type: 'restart' });
    if (run.dealt) { s.progress.deck = run.dealt; run.dealt = undefined; }
    if (finger) { hold(); run.dropping = true; } // the finger that says "again" already holds, if it stays
  }
  const again = (): Start => {
    if (s.progress.firstDone) first = false;
    return { ...test, firstRun: first, start: o.dist, again: !first && !o.dist };
  };
  /** Where the next go will begin, once this one is over, so that it can be drawn while he sits there. */
  function next(): GameView['after'] {
    if (!run.fallen && !(run.home?.again && rested(run.home))) return undefined;
    if (run.after) return run.after;
    const { street, tonight } = streetFor(s, nextSeed(run.seed), again()), { place, night } = street.spot(o.dist ?? 0);
    return run.after = { place, night, tonight };
  }
  function hold(): void {
    run.finger = run.touched = true;
    if (run.dealt) { s.progress.deck = run.dealt; run.dealt = undefined; } // now it counts
    if (!press(run.body)) return;
    if (run.visit && run.visit.since === undefined) run.body.limit = HIC.limit; // at the door water does not help
    run.full = run.still = false;
    s.emit({ type: 'holdStart' });
  }
  return {
    press() {
      if (run.home) { run.finger = true; if (rested(run.home)) { if (run.home.again) restart(); else putBinOut(run); } return; } // a good place to stop, or somebody has to put the bin out
      if (!run.fallen) { hold(); return; }
      run.finger = true;
      if (run.fallen.t >= FALL.lock) restart(); else run.eager = true;
    },
    release() {
      run.finger = false;
      if (run.home) { letIn(run, s); return; }
      if (run.fallen || run.visit?.spared) return;
      if (run.dropping) { run.body.holding = false; run.dropping = false; return; } // it was only a tap to start again
      if (run.body.holding && run.body.hold >= FIRST.taught) s.taught = true;
      const hic = release(run.body);
      if (hic) comeOut(run, s, hic);
    },
    step() {
      if (run.home) { stepHome(run, s); return; }
      trust(run, s); step(run, s); reach(run, s);
      if (!run.fallen) stepErrand(run, s);
      if (run.eager && run.fallen!.t >= FALL.lock) restart();
    },
    bank() { bank(run, s.progress); },
    newSitting() { s.sitting = 0; },
    leave() { forgotten(run); },
    view: (part = 1) => ({ ...staged(run, withHer(run, s.progress, viewOf(run, s.progress, part))), after: next(), told: run.fallen && run.told }),
    drainEvents() { const list = events; events = []; return list; },
    drainLines() { const list = lines; lines = []; return list; },
    restart,
    get homeward() { return homeward(run); },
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
  say(run, 'title', 'title', FIRST.start + TEXT.title);
  for (const t of run.texts) if (t.from !== undefined) t.x = t.from = TEXT.place; // after the measurement
  chalkUp(run, 0, CHALK.opening); // and his own chalk after that
  if (s.progress.best > 0) run.slip = { key: 'best', vars: { n: s.progress.best }, stays: SLIP.stays[1] }; // the second visit knows him: his record, in his own hand, from the first picture. Nothing else at the gate is any different
  return run;
}

type Start = StreetOptions & { start?: number; tonight?: TonightId; rare?: RareId };
/** The street of a go. What he has learnt so far decides what is on it. */
function streetFor({ progress, began }: Session, seed: number, o: Start): { street: Street; tonight?: TonightId; dealt?: Deck; fate?: RareId } {
  const { walks, lids, deck, notes } = progress, knows = !o.firstRun && o.start === undefined && !o.trick;
  const just = isJustYou(progress); // every third evening is an ordinary one then. Not all of them: somebody may need a while
  const drawn = knows && !o.tonight && !(just && walks % 3 === 0) && o.later === undefined ? draw({ walks, deck }, createRandom(seed ^ 0x3c6ef372), just || o.opens !== undefined) : undefined, tonight = o.tonight ?? drawn?.id;
  const fate = o.rare ?? (drawn ? fateOf(createRandom(seed ^ 0x1b56c4e9), walks, notes, tonight) : undefined);
  const street = createStreet(seed, { ...o, begins: (o.start ?? 0) >= 2500 ? o.start : undefined, clear: fate === 'late' || fate === 'hand' ? RARE.space[fate] : undefined, horse: fate === 'horse', later: o.later ?? (knows && walks >= LATER.goes), rows: o.rows ?? lids >= ROW.lids, fetch: progress.firstDone && !o.firstRun ? toFetch(progress) : undefined, hush: wanted(progress).includes('quiet'), kinder: o.start === undefined && !o.trick ? kinderOnes(progress) : [], known: progress.met, notFirst: began, evening: tonightOf(tonight) });
  return { street, tonight, fate, dealt: drawn?.id && drawn.deck };
}
/** What stands alone the next time that he meets it: the hard ones that he does not know, and whatever has stopped him twice running. */
function kinderOnes({ met, memory: { falls } }: Progress): ObstacleId[] {
  const again = falls && falls.n >= KINDER.twice && falls.by !== 'kerb' ? [falls.by] : [];
  return [...new Set([...MEETS.filter(id => !met.includes(id)), ...again])];
}
/** He drops in from above, as if he came over the roof. */
function begin(s: Session, seed: number, o: Start): Run {
  const { firstRun: first = false, start = 0 } = o, { best } = s.progress, { street, tonight, dealt, fate } = streetFor(s, seed, o);
  const { place, night, door } = street.spot(start), x = start - DROP.time * street.speed(start);
  const run: Run = {
    t: 0, seed, street, body: createBody(x), wasX: x, wasY: DROP.high, wasLeft: 0, wasWidth: 0, wasStride: 0, live: [], seen: new Set(), snacks: [], texts: [],
    finger: false, stride: 0, full: false, still: false, sandwich: false, safe: 0, clear: 0, hatOff: 0, stumble: 0, tripped: -9, chain: 0, bestChain: 0, lids: [], hats: tonightOf(tonight)?.hats ?? 0, gags: [], waits: 0, tonight, dealt, fate, woken: 0, sights: [], sightAt: between(s.random, ...SIGHTS.first),
    first, touched: true, rounds: 0, mercy: first ? FIRST.mistakes : s.short >= KIND.goes ? 1 : 0, help: helpFor(s.progress.memory),
    gag: nextGag(s), lastGag: s.progress.notes[s.progress.notes.length - 1] ?? 'overRoof', nears: [], noted: [], eager: false, dropping: false, bestWas: best, lastWas: first ? 0 : s.progress.last ?? 0, sittingWas: first ? 0 : s.sitting, passedBest: best <= start, place, night, tricks: [],
    from: Math.max(0, start), doors: 0, lastCm: Infinity, errand: createErrand(s.progress, x), ready: readyFor(s.progress), justYou: isJustYou(s.progress), shoes: s.progress.home > 0, remembers: remembered(s.progress), told: createTold(seed),
  };
  s.began = [place, street.spot(door).place];
  ({ left: run.wasLeft, width: run.wasWidth } = camera(run));
  fly(run.body, DROP.high, 0, 2 * DROP.high / square(DROP.time), DROP.time);
  if (tonight) write(run, 'note', `tonight.${tonight}`, start, undefined, TEXT.tonight); else write(run, 'place', `place${run.place}`, start);
  if (tonight === 'none') run.body.cured = Infinity; // until he is at the wrong door
  if (o.again) run.body.head = AGAIN.head;
  if (best > start + TEXT.stays) say(run, 'record', 'recordLine', best);
  chalkUp(run, start);
  if (start > 0) for (const t of [...street.at(start).things, ...street.at(start).treats]) if (t.x < start + GAP.beforeDoor) run.seen.add(t.key);
  return run;
}
