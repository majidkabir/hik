// Plays the game with the same two calls that a thumb has. It only knows what is on the screen.
import type { Game } from './game';
import { elsewhere } from './far-c';
import { untilDown } from './body';
import { camera } from './camera';
import { Pace } from './pace';
import { createRandom, type Random } from './random';
import type { Run } from './run';
import { airTime, ownEvery } from './physics';
import type { Live } from './live';
import { rideLeft } from './skate';
import { knocksAhead } from './live';
import { QUEUE, BAGS, BODY, CEMENT, DRUM, HIC, HOUSE, LID, NOBODYS, RUNS, SPRINGS, STEP } from './tuning';
import { slowsOf, windsOf } from './far-d';
import { calmsOf } from './far-i';
import { meet, past, spread, type Foothold, type Meeting } from './way';
import { keyMetres } from './visit';
import { noticeOf } from './nearly';

export interface Player {
  reaction: number;       // seconds from seeing something to doing something about it
  shaky: number;          // usual error of a press or a release, seconds
  lapse: number;          // how often a hold is clearly too short or too long
  lapseBy: number;
  brave: boolean;         // holds on at the front door
  showy?: number;         // how often he comes down on a lid when he could, and lets out a big one when there is nothing to lose
}
export const PERFECT: Player = { reaction: 0, shaky: 0, lapse: 0, lapseBy: 0, brave: false };
export const CLUMSY: Player = { reaction: 0.2, shaky: 0.05, lapse: 0.08, lapseBy: 0.28, brave: true };
export const PRACTISED: Player = { reaction: 0.2, shaky: 0.03, lapse: 0.02, lapseBy: 0.28, brave: true };

const MARGINS = [0.1, 0.05, 0.02, STEP, 0];
const BOAST = { room: 1.4, hold: 1.25 }; // seconds
const SURPRISE = 0.1; // seconds more, for something that he did not reckon with
interface Plan { press: number; release: number } // on the clock of the run

export interface Bot { play(): void }
/** Somebody with a purpose: what he would rather do than only survive (src/core/wisher.ts). */
export interface Tries { wants(run: Run): { lid(q: Live): boolean; loud: boolean }; street(run: Run): Plan | undefined; door(run: Run): Plan | undefined }

export function createBot(game: Game, who: Player, seed: number, tries?: Tries): Bot {
  const r = createRandom(seed), sight = new Map<number, number>();
  const wants = new Map<number, boolean>(); // the lids he has made up his mind about
  let plan: Plan | undefined, knew = '', down = false, run = game.run, aim: Live | undefined, asked = -9, committed = -9; // committed: until then he does what he wants

  function play(): void {
    if (game.run !== run) { run = game.run; committed = -9; plan = undefined; knew = ''; down = false; aim = undefined; asked = -9; sight.clear(); wants.clear(); }
    if (run.fallen || run.body.cured > 0) return;
    if (run.visit && !run.visit.landed) atTheDoor(); else onTheStreet();
    if (!plan) return;
    if (!down && run.t >= plan.press) { game.press(); down = true; }
    if (down && run.t >= plan.release) { game.release(); down = false; plan = undefined; knew = ''; }
  }

  function onTheStreet(): void {
    if (run.body.late !== undefined && !down) return; // band I: it is on its way, on a string
    if (run.body.bed || run.body.lying || run.body.nearly || run.body.float !== undefined || run.body.ticks || run.body.spun || (run.body.castle && !run.body.castle.out)) return; // nothing to do but laugh
    if (run.body.inside && down) { if (plan) plan.release = Math.min(plan.release, run.t + HIC.tap / 2); return; } // in the revolving door it was a tap, and a finger holds nothing there
    if (run.body.over && !down && !(plan && run.t >= plan.press) && run.body.over.t >= who.reaction + SURPRISE) { plan = { press: run.t, release: run.t + HIC.tap }; return; } // he sees that there is no pavement, and does the only thing there is
    const { body: b, live, t } = run, seen = camera(run), edge = seen.left + seen.width;
    const sign = (q: Live): number => noticeOf(q) * (run.street.speed(b.x) + (RUNS[q.id]?.speed ?? 0)); // it is announced at the edge
    for (const q of live) if (!sight.has(q.key) && q.x < edge + sign(q) && ((q.id !== 'cyclist' && q.id !== 'paperboy') || q.caught !== undefined) && (!q.misty || q.heard !== undefined)) sight.set(q.key, t); // a cyclist is known by her bell, a bundle of papers when it is thrown, and what stands in the fog when it is heard
    const known = live.filter(q => !q.away && !q.harmless && !q.startled && !elsewhere(q, b) && q !== run.ride?.q && !(q.id === 'revolving' && q.called) && q.id !== 'pigeons' && !NOBODYS.includes(q.id) && t - (sight.get(q.key) ?? Infinity) >= who.reaction).sort((p, q) => p.x - q.x);
    if (aim && plan && !aim.harmless && aim.x > b.x) return;
    aim = undefined;
    if (tries && !b.holding && !down && (!plan || t < plan.press)) { const p = tries.street(run); if (p) { plan = p; knew = ''; asked = -9; committed = p.release + 2 * STEP; } }
    if (t < committed) return;
    if ((who.showy || tries) && !b.flying && !b.holding && !plan) { const next = known.find(q => q.x + q.w > b.x); if (show(next) || boast(next)) return; }
    const now = known.map(q => (q.stands ? `${q.key}out` : q.key)).join() + (b.flying ? 'up' : '') + (b.holding ? 'hold' : '');
    if (now === knew || (plan && !down && t >= plan.press)) return;
    knew = now;
    const next = think(run, known);
    if (next === 'lost') return;
    if (!next) { if (!down) plan = undefined; return; }
    const slip = r() < who.lapse ? (r() < 0.5 ? -1 : 1) * who.lapseBy : 0;
    plan = { press: down ? plan!.press : t + next.press + who.shaky * gauss(r), release: 0 };
    plan.release = Math.max(plan.press + STEP, t + next.hop.t - (next.hop.late ?? 0) + who.shaky * gauss(r) + slip);
  }

  /** Down on the middle of the lid, if there is still time for it and his own hic does not come first. */
  function show(q: Live | undefined): boolean {
    if (!q || !LID.ids.includes(q.id) || q.word || q.row || q.caught !== undefined) return false;
    if (!wants.has(q.key)) wants.set(q.key, tries ? tries.wants(run).lid(q) && r() < 0.8 : r() < who.showy!);
    if (!wants.get(q.key)) return false;
    const { body: b, street, t } = run, height = q.hi + 0.3, hold = Math.max(HIC.tap, HIC.tap + (HIC.full - HIC.tap) * (height - HIC.low) / (HIC.high - HIC.low));
    const up = airTime(height) / 2 + airTime(height - q.hi) / 2, letGo = new Pace(b.x, street.speed).timeAt(q.x + q.w / 2) - up, own = (b.afters ? HIC.afterEvery : ownEvery(b.x)) - b.clock;
    if (letGo - hold < STEP || own < letGo - hold + 0.05) return false;
    const press = t + letGo - hold + who.shaky * gauss(r);
    plan = { press, release: Math.max(press + STEP, t + letGo + who.shaky * gauss(r)) }; aim = q;
    return true;
  }

  /** A long empty street ahead, as far as he can see. */
  function boast(next: Live | undefined): boolean {
    const { body: b, t } = run, landed = t - b.sinceLand;
    if (b.sinceLand < 0.2 || Math.abs(landed - asked) < STEP * 2 || b.water > 0) return false;
    asked = landed;
    if (next && next.x - b.x < BOAST.room * run.street.speed(b.x) || (tries ? !tries.wants(run).loud : r() > who.showy!)) return false;
    plan = { press: t + STEP, release: t + BOAST.hold + who.shaky * gauss(r) };
    return true;
  }

  function atTheDoor(): void {
    if (!who.brave || down || plan || run.visit!.since !== undefined) return;
    const own = tries?.door(run);
    if (own) { plan = own; return; }
    const due = (keyMetres(run.visit!, run.body.x) - HOUSE.due) / run.street.speed(run.body.x), press = run.t + due - 0.25 + 0.1 * gauss(r);
    if (due < 0.6) plan = { press, release: press + 0.6 + 0.7 * r() };
  }
  return { play };
}
const gauss = (r: Random): number => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r());

/** The next hop that gets him past everything he knows about, nothing if he should be left alone, or no idea at all. */
function think(run: Run, known: Run['live']): Foothold | 'lost' | undefined {
  const { start, list, ways } = lookAhead(run, known);
  for (let n = list.length; n > 0; n--) for (const margin of MARGINS) {
    const found = ways(n, margin), way = start.pressed === undefined ? found[0] : found.find(f => f !== start);
    if (way) return firstHop(way);
  }
  return list.length ? 'lost' : undefined;
}
/** Where he stands now, whom he will meet, and `ways`: where he can stand behind the first n of them, if a release may be so much early or late. Times are seconds from now. */
function lookAhead(run: Run, known: Run['live']): { start: Foothold; list: Meeting[]; ways(n: number, margin: number): Foothold[] } {
  const { body: b, street } = run, wet = run.live.find(q => (q.id === 'cement' || q.id === 'queue') && !b.flying && b.x > q.x && b.x < q.x + q.w), pace = new Pace(b.x + (b.slide ?? 0), wet ? x => street.speed(x) * (x < wet.x + wet.w ? (wet.id === 'queue' ? QUEUE.slow : CEMENT.slow) : 1) : street.speed, knocksAhead(run.live, b.x)); // sliding out of a puddle, he is as good as there; and in wet cement he is as slow as he is
  pace.winds = windsOf(run.live); pace.setSlows(slowsOf(run.live));
  pace.gums = run.live.filter(q => q.id === 'gum' && !q.harmless && !q.away).map(q => q.x); pace.gumNow = !!b.gum; pace.calms = calmsOf(run.live, b); pace.loud = b.loud ?? 0; pace.loads = run.live.filter(q => q.id === 'bags' && !q.away && !q.harmless).map(q => [q.x - BODY.half, q.x + BAGS.far]); if (b.laden !== undefined) pace.loads.push([-Infinity, b.laden]); pace.tunnels = run.live.filter(q => q.id === 'underpass' && !q.away).map(q => q.x); // band C
  pace.belts = street.at(b.x).belts ?? [];
  pace.springs = [...b.springs ? [{ left: b.springs }] : [], ...known.filter(q => q.id === 'springs').map(q => ({ x: q.x }))];
  const start: Foothold = {
    land: b.flying ? untilDown(b) : -b.sinceLand, own: true, press: 0, hics: [],
    hop: b.flying ? { t: -b.airT - (Math.sqrt(b.v0 ** 2 + 2 * b.g * b.y0) - b.v0) / b.g, hold: 0, height: b.y0 + b.v0 ** 2 / (2 * b.g), ...(b.floats ? { slow: Math.max(0, b.v0 / b.g - b.airT) } : {}) } : { t: -9, hold: 0, height: 0 },
    pressed: b.holding ? b.yawn ?? -b.hold : undefined, quiet: b.yawn, road: b.road && { at: b.road.at, t: -9, to: b.road.to, ...(b.road.cars ? { cars: true as const } : {}) },
  };
  if (b.drum) { const at = pace.timeAt(b.drum.x + DRUM.stars[2]), up = DRUM.throws[b.drum.level]!, height = b.drum.hi + up, t = at - (airTime(height) - airTime(up)) / 2; start.lid = at; start.hop = { t, hold: 0, height }; start.land = t + airTime(height); } // band H: it has him until its last star, and throws him on
  if (!b.holding && !b.flying) start.ownAt = b.afters > 0 ? HIC.afterEvery - b.clock : b.water + ownEvery(b.x) - b.clock;
  if (run.ride && !run.ride.back && !b.holding && !b.flying) start.ownAt = rideLeft(run.ride) + ownEvery(b.x); // on a board, and in a trolley, his hiccups rest
  if (b.yawn) start.ownAt = b.yawn + ownEvery(b.x); // yawning, he has none
  else if (b.flying && (b.afters || b.head)) start.ownAt = start.land + (b.afters ? HIC.afterEvery : ownEvery(b.x) - b.head);
  if (b.echo !== undefined && !b.holding) { start.ownAt = Math.max(start.land + (b.flying ? STEP : 0), b.echo); start.echo = true; }
  const door = b.inside && run.live.find(q => q.id === 'revolving' && q.called && q.act > 0); if (door) { start.land = pace.timeAt(door.x + door.w); start.ownAt = start.land + ownEvery(b.x); start.bounce = undefined; } // he will be out of the revolving door, and until then a finger is no hiccup
  if (b.flying && b.springs && !b.sprung && !b.castle && b.springs > start.land) { start.bounce = { t: start.land, hold: 0, height: SPRINGS.high }; start.land += airTime(SPRINGS.high); }
  const all: Meeting[] = known.map(q => meet(pace, q, q.caught === undefined ? undefined : -q.caught)), list = all.filter(m => m.to > 0);
  const behind = all.filter(m => m.to <= 0 && m.thing.id === 'cone' && m.heardAt !== undefined).map(m => ({ ...m, from: -Infinity, to: -Infinity })); // they can still set off the next one
  return { start, list, ways(n, margin) {
    let ways = [start];
    for (let i = 0; i < n && ways.length; i++) ways = spread(ways.flatMap(f => past(pace, [...behind, ...list.slice(Math.max(0, i - 3), i + 1)], f, margin, true)));
    return ways;
  } };
}
/**
 * Every way past all of `known` from where he is now, if a release may be `margin` seconds early or late: the last foothold of each, with the one `before` it, back to where he stands.
 * None if it cannot be done, or if nothing is in his way. The pencil thumb that comes back (first.ts) asks this, so that it never shows a touch that the rules would not keep.
 */
export function waysPast(run: Run, known: Run['live'], margin: number): Foothold[] {
  const { list, ways } = lookAhead(run, known);
  return list.length ? ways(list.length, margin) : [];
}
function firstHop(way: Foothold): Foothold | undefined {
  let f = way;
  while (f.before?.before) f = f.before; // the start itself has nothing before it
  return f.own ? undefined : f;
}
