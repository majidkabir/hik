// Plays the game with the same two calls that a thumb has. It only knows what is on the screen.
import type { Game } from './game';
import { cameraLeft, streetWidth } from './camera';
import { Pace } from './pace';
import { createRandom, type Random } from './random';
import type { Run } from './run';
import { ownEvery } from './physics';
import { HIC, HOUSE, STEP } from './tuning';
import { meet, past, spread, type Foothold, type Meeting } from './way';
import { keyMetres } from './visit';

export interface Player {
  reaction: number;       // seconds from seeing something to doing something about it
  shaky: number;          // usual error of a press or a release, seconds
  lapse: number;          // how often a hold is clearly too short or too long
  lapseBy: number;
  brave: boolean;         // holds on at the front door
}
export const PERFECT: Player = { reaction: 0, shaky: 0, lapse: 0, lapseBy: 0, brave: false };
export const CLUMSY: Player = { reaction: 0.2, shaky: 0.05, lapse: 0.08, lapseBy: 0.28, brave: true };

const MARGINS = [0.1, 0.05, 0.02, 0];
interface Plan { press: number; release: number } // on the clock of the run

export interface Bot { play(): void }

export function createBot(game: Game, who: Player, seed: number): Bot {
  const r = createRandom(seed), sight = new Map<number, number>();
  let plan: Plan | undefined, knew = '', down = false, run = game.run;

  function play(): void {
    if (game.run !== run) { run = game.run; plan = undefined; knew = ''; down = false; sight.clear(); }
    if (run.fallen || run.body.cured > 0) return;
    if (run.visit && !run.visit.landed) atTheDoor(); else onTheStreet();
    if (!plan) return;
    if (!down && run.t >= plan.press) { game.press(); down = true; }
    if (down && run.t >= plan.release) { game.release(); down = false; plan = undefined; knew = ''; }
  }

  function onTheStreet(): void {
    const { body: b, live, t } = run, edge = cameraLeft(run) + streetWidth(b.x);
    for (const q of live) if (!sight.has(q.key) && q.x < edge) sight.set(q.key, t);
    const known = live.filter(q => !q.away && !q.harmless && t - (sight.get(q.key) ?? Infinity) >= who.reaction).sort((p, q) => p.x - q.x);
    const now = known.map(q => q.key).join() + (b.flying ? 'up' : '') + (b.holding ? 'hold' : '');
    if (now === knew || (plan && !down && t >= plan.press)) return;
    knew = now;
    const next = think(run, known);
    if (next === 'lost') return;
    if (!next) { if (!down) plan = undefined; return; }
    const slip = r() < who.lapse ? (r() < 0.5 ? -1 : 1) * who.lapseBy : 0;
    plan = { press: down ? plan!.press : t + next.press + who.shaky * gauss(r), release: 0 };
    plan.release = Math.max(plan.press + STEP, t + next.hop.t + who.shaky * gauss(r) + slip);
  }

  function atTheDoor(): void {
    if (!who.brave || down || plan || run.visit!.since !== undefined) return;
    const due = (keyMetres(run.visit!, run.body.x) - HOUSE.due) / run.street.speed(run.body.x), press = run.t + due - 0.25 + 0.1 * gauss(r);
    if (due < 0.6) plan = { press, release: press + 0.6 + 0.7 * r() };
  }
  return { play };
}
const gauss = (r: Random): number => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r());

/** The next hop that gets him past everything he knows about, nothing if he should be left alone, or no idea at all. */
function think(run: Run, known: Run['live']): Foothold | 'lost' | undefined {
  const { body: b, street } = run, pace = new Pace(b.x, street.speed);
  const start: Foothold = {
    land: b.flying ? b.airFor - b.airT : -b.sinceLand, own: true, press: 0, hics: [],
    hop: b.flying ? { t: -b.airT, hold: 0, height: b.v0 ** 2 / (2 * b.g) } : { t: -9, hold: 0, height: 0 },
    pressed: b.holding ? -b.hold : undefined,
  };
  if (!b.holding && !b.flying) start.ownAt = b.afters > 0 ? HIC.afterEvery - b.clock : b.water + ownEvery(b.x) - b.clock;
  if (b.flying && (b.afters || b.head)) start.ownAt = start.land + (b.afters ? HIC.afterEvery : ownEvery(b.x) - b.head);
  const list: Meeting[] = known.map(q => meet(pace, q, q.caught === undefined ? undefined : -q.caught)).filter(m => m.to > 0);
  for (let n = list.length; n > 0; n--) for (const margin of MARGINS) {
    let ways = [start];
    for (let i = 0; i < n && ways.length; i++) ways = spread(ways.flatMap(f => past(pace, list.slice(Math.max(0, i - 3), i + 1), f, margin, true)));
    const way = start.pressed === undefined ? ways[0] : ways.find(f => f !== start);
    if (way) return firstHop(way, start);
  }
  return list.length ? 'lost' : undefined;
}
function firstHop(way: Foothold, start: Foothold): Foothold | undefined {
  if (way === start) return undefined;
  let f = way;
  while (f.before && f.before !== start) f = f.before;
  return f.own ? undefined : f;
}
