// Searches for a way through. The generator uses it to test every street it makes, and the bot uses it to play.
// Because walking never changes speed, a plan is only: when does he leave the ground, and how high.
import { airTime, clamp, hicHeight, hopY, isLoud, lerp, ownEvery } from './physics';
import type { Pace } from './pace';
import { spits } from './far-f';
import { hangs, isPit, landedOn, type Thing, runs } from './things';
import { BIKES, BIN_SITS, BODY, CONE, CROSSING, CYCLIST, DOG, FLOWERS, GATE, HIC, HOSE, JOGGER, KITE, LEAD, LID, MOWER, NOBODYS, PRAM, PROOF, SEESAW, SIZE, SOFA, SPRINKLER, STEP, WATCHMAN, YAWN, stringAt, UNDERFOOT, FOUNTAIN, CASTLE, REVOLVE, FEATHER, SPRINGS } from './tuning';

/** One hop: he leaves the ground at t. */
export interface Hop { t: number; hold: number; height: number }
/**
 * Standing on the ground again after a hop, with nothing held. The bot also starts in the middle of things:
 * `ownAt` when his next own hic is not the usual time away, `pressed` when he is already holding.
 * `lid`: when he was thrown on by one of a row. `hop` is then the hop from the pavement that would look the same from there on.
 */
export interface Foothold { land: number; hop: Hop; hics: number[]; own: boolean; press: number; before?: Foothold; ownAt?: number; pressed?: number; lid?: number; forced?: boolean; quiet?: number; bounce?: Hop } // bounce: band F, his spring shoes add this hop to the landing of `hop`, and `land` is the end of it. quiet: version 1.5, he has caught a yawn: until then he cannot hiccup, and a finger loads nothing // forced: a dog set it off; when exactly depends on what he did before
/** When Hik is at a thing: his front edge reaches it, his back edge leaves it. */
export interface Meeting { thing: Thing; from: number; to: number; heardAt?: number } // heardAt: a hic before now already set it off

/** When his own hic comes after a landing. It shortens a little on the way there. */
export function ownHicAt(pace: Pace, land: number, head = 0): number {
  let t = land + ownEvery(pace.xAt(land)) - head;
  for (let i = 0; i < 3; i++) t = land + ownEvery(pace.xAt(t)) - head;
  for (const b of pace.belts) if (b.calm && pace.xAt(land) < b.to && pace.xAt(t) >= b.from) t = pace.timeAt(b.to) + ownEvery(b.to); // band F: on a red carpet he has none, and then it is a whole wait
  return t;
}

const holds = [0.1, 0.18, 0.26, 0.34, 0.42, 0.5, 0.58, 0.66, 0.74, 0.82, 0.9];
const KEEP = 14;
const JETS = BODY.half + FOUNTAIN.half; // band F: so near the middle of a jet he is in it
const CONE_LOOKS = 12; // both move; how often to look while they pass
const OWN = 0.02; // his own hic is exact, up to a step or two
const CLOSE = 0.04; // landing this short before a thing is not a plan

export function meet(pace: Pace, thing: Thing, heardAt?: number): Meeting { return { ...times(pace, thing, heardAt), heardAt }; }
function times(pace: Pace, thing: Thing, heardAt?: number): Meeting {
  if (thing.id === 'yawn') { const from = (heardAt ?? pace.timeAt(thing.x - YAWN.from - BODY.half)) + YAWN.tell; return { thing, from, to: from + YAWN.lasts }; } // from when it is catching until it is over
  if (thing.id === 'cyclist') { const from = (heardAt ?? pace.timeAt(thing.x - BODY.half)) + CYCLIST.before; return { thing, from, to: from + (thing.w + 2 * BODY.half) / CYCLIST.faster }; } // while she is beside him. If she has rung, thing.x is where she is, and nobody needs it
  if (isPit(thing) || thing.id === 'sprinkler' || thing.id === 'cat' || thing.id === 'puddle' || thing.id === 'cement' || UNDERFOOT.includes(thing.id)) return { thing, from: pace.timeAt(thing.x), to: pace.timeAt(thing.x + thing.w) };
  if (runs(thing.id)) return meetJogger(pace, thing);
  if (thing.id === 'fountain') return { thing, from: pace.timeAt(thing.x + FOUNTAIN.at[0] - JETS), to: pace.timeAt(thing.x + FOUNTAIN.at[2] + JETS) }; // from the first jet to the last
  if (thing.id === 'feather') { const t = pace.timeAt(thing.x + FEATHER.at); return { thing, from: t, to: t }; }
  if (thing.id === 'dog') { const t = pace.timeAt(thing.x - DOG.barks - BODY.half); return { thing, from: t, to: t }; } // the moment it barks
  if (thing.id === 'flowers') { const t = pace.timeAt(thing.x + FLOWERS.at - 2 * STEP); return { thing, from: t, to: t }; } // the moment of the sneeze. What it does to him the pace knows
  if (thing.id === 'seesaw') return { thing, from: pace.timeAt(thing.x - BODY.half), to: pace.timeAt(thing.x + SEESAW.near + BODY.half) }; // its near end, where he comes down
  if (thing.id === 'crossing') return { thing, from: pace.timeAt(thing.x + CROSSING.at - BODY.half), to: pace.timeAt(thing.x + CROSSING.at + CROSSING.wide + BODY.half) }; // where the bonnet is, when it is there
  if (thing.id === 'pram') return { thing, from: pace.timeAt(thing.x - PRAM.hears - BODY.half), to: pace.timeAt(thing.x + thing.w + BODY.half) }; // for as long as the baby can hear him
  return { thing, from: pace.timeAt(thing.x - BODY.half), to: pace.timeAt(thing.x + thing.w + BODY.half) };
}
function meetJogger(pace: Pace, thing: Thing): Meeting {
  const start = Math.max(0, pace.timeAt(thing.x - JOGGER.startsAt - BODY.half)); // if she is on her way already, thing.x is where she is now
  const when = (x: number): number => { // both are moving; a few rounds settle it
    let t = start;
    for (let i = 0; i < 8; i++) t = pace.timeAt(x - JOGGER.speed * (t - start));
    return t;
  };
  return { thing, from: when(thing.x - BODY.half), to: when(thing.x + thing.w + BODY.half) };
}

const heard = (pace: Pace, thing: Thing, t: number, within: number): boolean => {
  const front = pace.xAt(t) + BODY.half;
  return front > thing.x - within && front < thing.x;
};
/** The foothold that is being looked at, with the way that led there: for things that care how loud a hic was, and not only when it came. */
let chain: Foothold | undefined;
/**
 * How high the hic at t threw him, at the least and at the most. The hop that is being tried is known exactly, because whoever tries it tries it early and late as well.
 * One from earlier on the way may have been let go `PROOF.margin` early or late. His own, and what a lid threw out of him, are small.
 */
function heights(t: number, hop?: Hop): [least: number, most: number] {
  if (hop && Math.abs(hop.t - t) < 1e-6) return [hop.height, hop.height];
  for (let f = chain; f; f = f.before) if (Math.abs(f.hop.t - t) <= PROOF.margin + 1e-6) return f.own || f.lid !== undefined || !f.hop.hold ? [HIC.low, HIC.low] : [hicHeight(f.hop.hold - PROOF.margin), hicHeight(f.hop.hold + PROOF.margin)];
  return [HIC.low, HIC.low];
}
/** For how long the hic at t had him in the air, at the least and at the most: from the pavement, or thrown on by a lid, which takes longer. */
function flights(t: number, hop?: Hop): [least: number, most: number] {
  if (hop && Math.abs(hop.t - t) < 1e-6) return [airTime(hop.height), airTime(hop.height)];
  for (let f = chain; f; f = f.before) {
    if (f.lid !== undefined && Math.abs(f.lid - t) <= PROOF.margin + 1e-6) return [f.land - f.lid, f.land - f.lid];
    if (Math.abs(f.hop.t - t) <= PROOF.margin + 1e-6) return f.own || !f.hop.hold ? [airTime(f.hop.height || HIC.low), airTime(f.hop.height || HIC.low)] : [airTime(hicHeight(f.hop.hold - PROOF.margin)), airTime(hicHeight(f.hop.hold + PROOF.margin))];
  }
  return [airTime(HIC.low), airTime(HIC.low)];
}
/** When a cone's own hop starts, for each hic that it caught. */
function coneHops(pace: Pace, { thing, heardAt }: Meeting, hics: number[], near: readonly Meeting[]): number[] {
  if (thing.row || thing.posted) return []; // it stands to attention, or does not know him without his hat
  const out: number[] = heardAt === undefined ? [] : [heardAt + CONE.puff];
  const his = hics.filter(t => heard(pace, thing, t, CONE.hears)).map(t => ({ t, his: true })); // and each cone once from the one before it
  const theirs = near.filter(m => m.thing.id === 'cone' && !m.thing.cats && m.thing.x < thing.x && thing.x - m.thing.x < CONE.hears).flatMap(m => coneHops(pace, m, hics, near)).filter(t => t > 0).map(t => ({ t, his: false }));
  let { rung } = thing;
  for (const { t, his: mine } of [...his, ...theirs].sort((a, b) => a.t - b.t)) {
    if (t < (out[out.length - 1] ?? -99) + airTime(CONE.high) || (!mine && rung)) continue;
    out.push(t + CONE.puff); rung ||= !mine;
  }
  return out;
}

/** Is a sprinkler watering the pavement, so long after it began? `beat`: where in its round it began. */
export const spraying = (beat: number, since: number): boolean => since >= 0 && (beat + since) % (SPRINKLER.on + SPRINKLER.off) < SPRINKLER.on;
/** A pedestrian light, so long after its round began. `beat`: where in its round it began. red: the red man is lit. warn: 0..1 through the flashing before that. solid: the car is across the pavement. car: 0..1, how far out it is. */
export function lightAt(beat: number, since: number): { red: boolean; warn?: number; solid: boolean; car: number } {
  const { green, red, warns, comes, backs } = CROSSING, p = (beat + Math.max(0, since)) % (green + red), u = (p - green) / comes;
  if (p < green) return { red: false, solid: false, warn: p >= green - warns ? (p - green + warns) / warns : undefined, car: beat + since >= green + red && p < backs ? 1 - p / backs : 0 }; // it has been out, and backs away
  return { red: true, solid: u >= 1, car: u >= 1 ? 1 : u < 0.7 ? lerp(0.05, 0.3, u / 0.7) : lerp(0.3, 1, (u - 0.7) / 0.3) };
}
/** Band B: how high the dog, the lead and the jogger are between two places, metres from the dog's nose. */
export function leadUnder(from: number, to: number): number {
  if (to > LEAD.gap && from < SIZE.lead.w) return SIZE.lead.hi;
  const line = to > LEAD.collar && from < LEAD.hand ? lerp(LEAD.low, LEAD.high, (Math.min(to, LEAD.hand) - LEAD.collar) / (LEAD.hand - LEAD.collar)) : 0;
  return Math.max(line, to > 0 && from < LEAD.long ? LEAD.dog : 0);
}
/** Is a robot mower out on the pavement, so long after its round began? `beat`: where in its round it began. */
export const mowing = (beat: number, since: number): boolean => since >= 0 && (beat + since) % (MOWER.in + MOWER.out) >= MOWER.in;
/** How high a bin is, so long after a hic woke it. */
export const sitting = (lying: number, t: number): number => lerp(lying, BIN_SITS.high, clamp(t / BIN_SITS.time));

/** Does this path through the air, or along the ground without a hop, get past one thing? */
function passes(pace: Pace, m: Meeting, hop: Hop | undefined, held: (t: number) => boolean, hics: number[], near: readonly Meeting[]): boolean {
  const { thing, from, to } = m;
  const y = (t: number): number => (hop ? hopY(hop.height, t - hop.t) : 0);
  if (thing.id === 'squeak' || thing.id === 'letterbox' || thing.id === 'leaves') return true; // band B: nor are these
  if (thing.id === 'pigeons' || thing.id === 'springs' || thing.id === 'castle' || thing.id === 'revolving' || thing.id === 'feather' || thing.id === 'carpet' || thing.id === 'dog' || thing.id === 'yawn' || thing.id === 'flowers' || NOBODYS.includes(thing.id)) return true; // they are in nobody's way
  if (thing.id === 'hose') { // over it for as long as it is tight and he is at it
    const tight = (m.heardAt ?? pace.timeAt(thing.x - HOSE.from - BODY.half)) + HOSE.tell, a = Math.max(from, tight) - 2 * STEP, b = Math.min(to, tight + HOSE.tight) + 2 * STEP;
    return a >= b || (y(a) > thing.hi && y(b) > thing.hi);
  }
  if (thing.id === 'fountain') { // in none of its jets while it is there, a little before and after too: walking cannot be early or late, but a step is a step
    const began = m.heardAt ?? pace.timeAt(thing.x - FOUNTAIN.wakes - BODY.half), beat = thing.beat ?? 0;
    for (let t = from - PROOF.margin; t < to + PROOF.margin + STEP; t += 2 * STEP) if (y(t) <= thing.hi) { const x = pace.xAt(t) - thing.x; if (FOUNTAIN.at.some((at, i) => Math.abs(x - at) < JETS + 0.03 && (spits(i, beat, t - began + PROOF.margin) || spits(i, beat, t - began - PROOF.margin)))) return false; }
    return true;
  }
  if (thing.id === 'plank' || thing.id === 'bubble') return !hop || hop.t < from || hop.t > to; // no hiccup leaves the ground there. Whoever tries one tries it early and late as well
  if (thing.id === 'cyclist') return !hop || hop.t + airTime(hop.height) < from || hop.t > to; // on his feet for as long as she is beside him
  if (thing.id === 'puddle') { const land = hop ? hop.t + airTime(hop.height) : -Infinity; return land < from - OWN || land > to + OWN; } // walk through it, hop over it, but never come down in it: the slide is nobody's plan
  if (thing.id === 'pram') return !hics.some(t => t > from - PROOF.margin && t < to + PROOF.margin && isLoud(heights(t, hop)[1])); // nothing loud while it can hear him, also when a thumb is a moment late
  if (thing.id === 'gate') { // open before he is there, whatever he does then: a loud one, well inside its hearing, and early enough also when it is let go a moment late
    const ready = from - GATE.opens - PROOF.margin;
    return (m.heardAt ?? Infinity) <= ready || hics.some(t => t <= ready && heard(pace, thing, t, GATE.hears - GATE.spare) && isLoud(heights(t, hop)[0]));
  }
  if (thing.id === 'bikes') {
    return (m.heardAt ?? Infinity) + BIKES.fall <= from || hics.some(t => heard(pace, thing, t, BIKES.hears) && t + BIKES.fall <= from);
  }
  if (thing.id === 'cone') {
    const jumps = coneHops(pace, m, hics, near);
    for (let i = 0; i <= CONE_LOOKS; i++) {
      const t = from + (to - from) * i / CONE_LOOKS;
      let base = 0; for (const j of jumps) base = Math.max(base, hopY(CONE.high, t - j));
      if (y(t) <= base + thing.hi && y(t) + BODY.stand >= base) return false;
    }
    return true;
  }
  if (isPit(thing) || thing.id === 'cement') return !!hop && hop.t < from && hop.t + airTime(hop.height) > to; // wet cement does not end a walk, but it costs time that no plan has: over it, like a hole
  if (thing.id === 'sprinkler') { // dry whenever his feet are on that part of the pavement, and a little before and after: walking cannot be early or late, but a step is a step
    const began = m.heardAt ?? pace.timeAt(thing.x - SPRINKLER.wakes - BODY.half), up = hop ? hop.t : Infinity, down = hop ? hop.t + airTime(hop.height) : -Infinity;
    for (let t = from - PROOF.margin; t < to + PROOF.margin + STEP; t += 2 * STEP) if ((t <= up || t >= down) && spraying(thing.beat ?? 0, t - began + 2 * STEP)) return false;
    for (let t = from - PROOF.margin; t < to + PROOF.margin + STEP; t += 2 * STEP) if ((t <= up || t >= down) && spraying(thing.beat ?? 0, t - began - 2 * STEP)) return false;
    return true;
  }
  if (thing.id === 'lead') { // over the dog, over the lead, over her: each at the moment when he is above it
    for (let t = from; t <= to + STEP; t += 2 * STEP) { const front = (t - from) / (to - from) * (thing.w + 2 * BODY.half); if (y(t) <= leadUnder(front - 2 * BODY.half, front) + LEAD.spare) return false; } // and a little more: the game goes in steps, and she comes towards him in them
    return true;
  }
  if (thing.id === 'mower') { // over it whenever it is out while he is there, and a little before and after: he cannot walk early or late
    const began = m.heardAt ?? pace.timeAt(thing.x - MOWER.wakes - BODY.half);
    for (let t = from - PROOF.margin; t < to + PROOF.margin + STEP; t += 2 * STEP) if (y(t) <= thing.hi && (mowing(thing.beat ?? 0, t - began + 2 * STEP) || mowing(thing.beat ?? 0, t - began - 2 * STEP))) return false;
    return true;
  }
  if (thing.id === 'kite') { // over its low end, early; or under it with bent knees where it is at the height of his head, late; or over that part too
    const peg = pace.timeAt(thing.x), low = pace.timeAt(thing.x + KITE.over), head = pace.timeAt(thing.x + KITE.duck[0] - BODY.half);
    if (y(peg - PROOF.margin) > stringAt(0) + KITE.spare && y(low + PROOF.margin) > stringAt(KITE.over) + KITE.spare) return true; // and a little before and after: his own hiccup is not as exact as a plan (it was 0.04 s late after two of them, and he was in the string)
    return (held(head) && held(to) && y(head) <= 0 && y(to) <= 0) || (y(head) > thing.hi && y(to) > thing.hi);
  }
  if (thing.id === 'crossing') { // through on green, or over the bonnet. The whole of red counts as shut, a little before and after too: walking cannot be early or late, but a step is a step
    const began = m.heardAt ?? pace.timeAt(thing.x - CROSSING.wakes - BODY.half), shut = (t: number): boolean => lightAt(thing.beat ?? 0, t - began + 2 * STEP).red || lightAt(thing.beat ?? 0, t - began - 2 * STEP).red;
    for (let t = from - PROOF.margin; t < to + PROOF.margin + STEP; t += 2 * STEP) if (y(t) <= thing.hi && shut(t)) return false;
    return true;
  }
  if (thing.id === 'watchman' && !hangs(thing)) { // his pole is down. Will a hic have woken him, and will it be up when he gets there? Over it while it is down; under it, or high over it, once it is up
    const over = (h: number): boolean => y(from) > h && y(to) > h, first = (within: number): number | undefined => hics.filter(t => heard(pace, thing, t, within)).sort((a, b) => a - b)[0];
    const way = (woke: number | undefined): boolean => {
      if (woke === undefined) return over(thing.hi);
      const [least, most] = flights(woke, hop), up = (air: number): number => woke + Math.max(WATCHMAN.wakes, air) + WATCHMAN.lifts; // he lifts when the hop that woke him is over
      if (up(most) + PROOF.margin <= from) return (held(from) && held(to) && y(from) <= 0 && y(to) <= 0) || over(WATCHMAN.over);
      return up(least) - PROOF.margin > from && over(thing.hi);
    };
    if (m.heardAt !== undefined) return way(m.heardAt);
    const surely = first(WATCHMAN.hears - WATCHMAN.spare), maybe = first(WATCHMAN.hears + WATCHMAN.spare); // a hic right at the edge of his hearing may wake him or not: then the way has to be good for both
    return way(maybe) && (maybe === surely || way(surely));
  }
  if (hangs(thing)) {
    if (thing.lo < BODY.stand) return held(from) && held(to) && y(from) <= 0 && y(to) <= 0;
    const top = hop ? Math.min(to, Math.max(from, hop.t + airTime(hop.height) / 2)) : from;
    return y(top) + BODY.stand < thing.lo;
  }
  if (!thing.asleep) return y(from) > thing.hi && y(to) > thing.hi;
  const woken = m.heardAt ?? hics.find(t => heard(pace, thing, t, BIN_SITS.hears)) ?? Infinity;
  return [from, (from + to) / 2, to].every(t => y(t) > sitting(thing.hi, t - woken));
}

/** A row is not in here: it is not passed, he comes down on it. */
function hopPasses(pace: Pace, near: Meeting[], since: number, press: number, hop: Hop, hics: number[]): boolean {
  const land = hop.t + airTime(hop.height), held = (t: number): boolean => t >= press + BODY.duckTime && t <= hop.t;
  return near.every(m => landedOn(m.thing) || m.to < since || m.from > land || passes(pace, m, hop, held, hics, near));
}

/** When his feet come down on the lid of m, if this hop brings them there. */
function comesDown({ thing, from, to }: Meeting, hop: Hop): number | undefined {
  if (hop.height < thing.hi) return undefined;
  const top = hop.t + airTime(hop.height) / 2, down = top + Math.sqrt(2 * (hop.height - thing.hi) / HIC.gravity), front = hopY(hop.height, from - hop.t);
  if (from < top) return front > thing.hi && down <= to ? down : undefined;
  return down > to ? undefined : down >= from ? down : front > thing.hi - LID.grace / 2 ? from : undefined;
}
/** From a lid at `at` he flies on, untouched. */
function thrown(f: Foothold, down: number, { id, hi }: Thing): Foothold {
  const at = down + (id === 'sofa' ? SOFA.carry : 0) /* a sofa carries him first, at his own pace, and throws him on when it is put down */, height = hi + LID.plain, hop = { t: at - (airTime(height) - airTime(LID.plain)) / 2, hold: 0, height };
  return { land: hop.t + airTime(height), hop, press: hop.t, own: true, lid: at, hics: id === 'cone' ? f.hics : [...f.hics.slice(-2), at], before: f };
}

/**
 * Every useful place to stand after getting past the last meeting of `near`, starting from `from`.
 * `margin`: a release this much early or late must also work.
 * `airHold`: he may start holding before he lands. The generator does not count on it.
 */
export function past(pace: Pace, near: Meeting[], from: Foothold, margin: number, airHold = false): Foothold[] {
  const was = chain; chain = from;
  try { return ways(pace, near, from, margin, airHold); } finally { chain = was; }
}
function ways(pace: Pace, near: Meeting[], from: Foothold, margin: number, airHold: boolean): Foothold[] {
  const now = near[near.length - 1]!, out: Foothold[] = [];
  const early = (f: Foothold): number[] => (f.own && f.lid === undefined && !f.forced ? [-OWN, 0, OWN] : [-margin, 0, margin]);
  const still = (): boolean => false;
  if (now.thing.id === 'springs') return from.land < now.from && now.from - from.land < margin + 2 * STEP ? [] : settled(pace, from) ?? []; // on his feet, or while he is in the air: not just as he lands
  if (now.thing.id === 'dog') return pastDog(pace, near, from, margin, airHold);
  if (now.thing.id === 'yawn') return pastYawn(pace, near, from, margin);
  if (now.thing.id === 'castle') return offCastle(pace, now, from);
  if (now.thing.id === 'revolving') return throughDoor(pace, now, from);
  if (now.thing.id === 'feather') return pastFeather(pace, near, from, margin);
  if (now.thing.id === 'carpet') return pastCarpet(pace, near, from, margin);
  const edge = now.thing.id === 'puddle' || now.thing.id === 'cyclist' ? margin + OWN : 0; // version 1.5: what is walked past, but must not be landed in. Down just before it is down in it, if he let go a little late: so that landing has to stand the test as well
  if (from.land >= now.from - edge) { // he is still in the air from the last one, and it was checked against everything near
    const { lid, hop } = from, since = lid ?? before(from).land, hics = lid === undefined ? before(from).hics : from.hics;
    if (!early(from).every(e => hopPasses(pace, near, since, from.press, shifted(hop, e), lid === undefined ? [...hics, hop.t + e] : hics) && bounces(pace, near, from, e))) return out;
    if (landedOn(now.thing)) {
      const at = comesDown(now, hop);
      return at !== undefined && early(from).every(e => comesDown(now, shifted(hop, e)) !== undefined) ? [thrown(from, at, now.thing)] : out;
    }
    return [now.thing.startles && now.to < from.land && from.pressed === undefined ? { ...from, ownAt: from.land + HIC.afterEvery } : from];
  }
  const own = from.pressed !== undefined ? Infinity : from.ownAt ?? ownHicAt(pace, from.land);
  const walksPast = (f: Foothold, next: number): boolean => {
    const was = chain; chain = f;
    try { return next > now.to + margin && early(f).every(e => passes(pace, now, undefined, still, f.hics.map((t, i) => (i === f.hics.length - 1 ? t + e : t)), near)); } finally { chain = was; }
  };
  if (from.pressed === undefined && walksPast(from, own)) out.push(from);
  if (from.land > now.from - Math.max(CLOSE, margin)) return out; // too close for anything but walking on
  if (from.pressed !== undefined && from.pressed + HIC.limit > now.to + margin && passes(pace, now, undefined, t => t > from.pressed! + BODY.duckTime, from.hics, near)) out.push(from);

  const soonest = Math.max(0, (airHold ? from.lid ?? from.hop.t : from.land) + PROOF.settle);
  const tryHop = (hold: number, t: number): void => {
    const press = t - hold;
    if (from.pressed === undefined && (press < soonest || t < from.land + PROOF.settle || press > own - margin) || hold < 0.02 || hold > HIC.limit - margin) return;
    if (Math.abs(hold - HIC.bigFrom) < margin + 2 * STEP) return; // a big one or not? Nobody can be asked to know
    if (from.quiet !== undefined && (from.pressed === undefined ? press : t - margin) < from.quiet) return; // he is yawning
    if (now.thing.id === 'cyclist' && from.pressed === undefined && press < now.from - CYCLIST.before + CYCLIST.notice) return; // nobody knows about her until she rings
    const hop = shifted({ t, hold, height: 0 }, 0), row = landedOn(now.thing);
    for (const e of margin ? [0, -margin, margin] : [0]) {
      const h = shifted(hop, e);
      if (!hopPasses(pace, near, from.land, press, h, [...from.hics, h.t]) || row && comesDown(now, h) === undefined) return;
    }
    if (row) {
      const at = comesDown(now, hop)!;
      out.push(thrown({ land: at, hop, press, own: false, hics: [...from.hics.slice(-2), t], before: from }, at, now.thing));
      return;
    }
    const land = t + airTime(hop.height), started = near.some(m => m.thing.startles && m.to > t && m.to < land);
    const [next] = settled(pace, { land, hop, press, own: false, hics: [...from.hics.slice(-2), t], before: from, ownAt: started ? land + HIC.afterEvery : undefined }) ?? [];
    if (!next || (next.bounce && ![0, -margin, margin].every(e => bounces(pace, near, next, e)))) return;
    if (next.land > now.from || walksPast(next, next.ownAt ?? ownHicAt(pace, next.land))) out.push(next);
  };
  if (hangs(now.thing) || now.thing.id === 'plank' || now.thing.id === 'bubble' || now.thing.id === 'cyclist' || now.thing.id === 'watchman') { // held in until it is behind him; or under his pole, once it is up
    for (let t = now.to + margin + STEP; t < now.to + 0.4; t += 0.08)
      if (from.pressed !== undefined) tryHop(t - from.pressed, t);
      else for (let press = now.from - BODY.duckTime - margin - STEP; press > t - HIC.limit; press -= 0.12) tryHop(t - press, t);
  }
  const earliest = now.thing.id === 'bikes' ? pace.timeAt(now.thing.x - BODY.half - BIKES.hears) : now.thing.id === 'gate' ? pace.timeAt(now.thing.x - BODY.half - GATE.hears) : now.from - airTime(HIC.high);
  for (let t = from.pressed === undefined ? Math.max(earliest, from.land + PROOF.settle) : Math.max(0, from.land); t < now.from; t += 0.04)
    for (const hold of from.pressed === undefined ? holds : [t - from.pressed]) tryHop(hold, t);

  if (own < now.to) { // or leave him alone and let his own hic come
    const hop = { t: own, hold: 0, height: HIC.low }, [alone] = settled(pace, { land: own + airTime(HIC.low), hop, press: own, own: true, hics: [...from.hics.slice(-2), own], before: from }) ?? [];
    if (alone && bounces(pace, near.slice(0, -1), alone, 0) && near.slice(0, -1).every(m => m.to < own || m.from > alone.land || passes(pace, m, hop, still, alone.hics, near))) out.push(...past(pace, near, alone, margin, airHold));
  }
  return out;
}
/**
 * Version 1.4: a dog barks at one moment, and what follows depends on what he is doing then. Holding: nothing, and he lets go when he likes. On his feet: his hic comes out there and then.
 * In the air: it comes out when his feet touch. Where it cannot be told which of two of these it will be (his own hic is due at about that moment), there is no way through here.
 * `deep`: he has already hopped once before the bark; that is enough.
 */
function pastDog(pace: Pace, near: Meeting[], from: Foothold, margin: number, airHold: boolean, deep = false): Foothold[] {
  const was = chain; chain = from;
  try { return dogWays(pace, near, from, margin, airHold, deep); } finally { chain = was; }
}
function dogWays(pace: Pace, near: Meeting[], from: Foothold, margin: number, airHold: boolean, deep: boolean): Foothold[] {
  if (from.quiet !== undefined && near[near.length - 1]!.from < from.quiet + margin) return near[near.length - 1]!.from < from.quiet - margin ? [from] : []; // he is yawning: the bark sets nothing off
  const T = near[near.length - 1]!.from, out: Foothold[] = [], pressed = from.pressed, own = pressed !== undefined ? Infinity : from.ownAt ?? ownHicAt(pace, from.land);
  const soonest = Math.max(0, (airHold ? from.lid ?? from.hop.t : from.land) + PROOF.settle);
  const forced = (at: number): void => {
    const hop: Hop = { t: at, hold: 0, height: HIC.low };
    if ([-margin, 0, margin].every(e => hopPasses(pace, near, Math.min(from.land, at), at + e, shifted(hop, e), [...from.hics, at + e]))) out.push({ land: at + airTime(HIC.low), hop, press: at, own: true, forced: true, hics: [...from.hics.slice(-2), at], before: from });
  };
  const hopAt = (hold: number, t: number): Foothold | undefined => { // a hic that he lets go himself, at t, with his feet on the pavement
    if (hold < 0.02 || hold > HIC.limit - margin || Math.abs(hold - HIC.bigFrom) < margin + 2 * STEP || t < from.land + (pressed === undefined ? PROOF.settle : 0)) return undefined;
    const hop = shifted({ t, hold, height: 0 }, 0);
    for (const e of margin ? [0, -margin, margin] : [0]) if (!hopPasses(pace, near, from.land, t - hold, shifted(hop, e), [...from.hics, t + e])) return undefined;
    return { land: t + airTime(hop.height), hop, press: t - hold, own: false, hics: [...from.hics.slice(-2), t], before: from };
  };
  for (let t = T + margin + STEP; t < T + 0.9; t += 0.04) for (const hold of pressed !== undefined ? [t - pressed] : holds) { // held in while it barks
    if (pressed === undefined && (t - hold < soonest || t - hold > Math.min(own, T) - margin - STEP)) continue;
    const f = hopAt(hold, t); if (f) out.push(f);
  }
  if (pressed !== undefined) { // or he lets go before it does
    if (!deep) for (let t = Math.max(0, from.land); t < T - margin; t += 0.04) { const f = hopAt(t - pressed, t); if (f) out.push(...pastDog(pace, near, f, margin, airHold, true)); }
    return out;
  }
  if (from.land >= T - margin) forced(Math.max(T, from.land)); // in the air, or only just down: it comes out when his feet touch
  else if (own > T + margin) forced(T); // on his feet, with nothing held
  else if (own < T - margin) { // his own comes first, and what the bark does depends on where that leaves him
    const hop: Hop = { t: own, hold: 0, height: HIC.low }, alone: Foothold = { land: own + airTime(HIC.low), hop, press: own, own: true, hics: [...from.hics.slice(-2), own], before: from };
    if (near.every(m => m.to < own || m.from > alone.land || passes(pace, m, hop, () => false, alone.hics, near))) out.push(...pastDog(pace, near, alone, margin, airHold, deep));
  }
  if (!deep && from.land < T - margin) for (let t = Math.max(T - 1.4, from.land + PROOF.settle); t < T - margin; t += 0.04) for (const hold of holds) { // or a hic of his own choosing, before it barks
    if (t - hold < soonest || t - hold > own - margin) continue;
    const f = hopAt(hold, t); if (f) out.push(...pastDog(pace, near, f, margin, airHold, true));
  }
  return out;
}
/**
 * Version 1.5: a yawn is catching at one moment, and until it is over there is no hiccup of any kind. What is in the air then stays in the air; his own, if it was due before, has come and gone.
 * Where it cannot be told whether his own comes out or is swallowed (it is due at about that moment), there is no way through here. Nobody is asked to hiccup because of a yawn.
 */
function pastYawn(pace: Pace, near: Meeting[], from: Foothold, margin: number): Foothold[] {
  const { from: Y0, to: Y1 } = near[near.length - 1]!, own = from.pressed !== undefined ? Infinity : from.ownAt ?? ownHicAt(pace, from.land);
  const calm = (f: Foothold): Foothold => ({ ...f, ownAt: Y1 + ownEvery(pace.xAt(Y1)), quiet: Y1, pressed: f.pressed === undefined ? undefined : Math.max(f.pressed, Y1) });
  if (from.land >= Y0 || own > Y0 + margin) return [calm(from)];
  if (own > Y0 - margin) return [];
  const hop: Hop = { t: own, hold: 0, height: HIC.low }, alone: Foothold = { land: own + airTime(HIC.low), hop, press: own, own: true, hics: [...from.hics.slice(-2), own], before: from };
  return near.slice(0, -1).every(m => m.to < own || m.from > alone.land || passes(pace, m, hop, () => false, alone.hics, near)) ? pastYawn(pace, near, alone, margin) : [];
}
/** Band F: his own hic comes before he is on the red carpet, or a whole wait after it. Where nobody can tell which, there is no way through here. */
function pastCarpet(pace: Pace, near: Meeting[], from: Foothold, margin: number): Foothold[] {
  const now = near[near.length - 1]!, own = from.pressed !== undefined ? Infinity : from.ownAt ?? ownHicAt(pace, from.land);
  if (from.land >= now.to || from.pressed !== undefined) return [from];
  if (from.land >= now.from || own > now.from + margin) return [{ ...from, ownAt: now.to + ownEvery(pace.xAt(now.to)) }];
  if (own > now.from - margin) return [];
  const alone = byItself(pace, near, from, own); return alone ? pastCarpet(pace, near, alone, margin) : [];
}
/** Band F: with spring shoes on, a landing is not the end of it. Nothing where nobody can tell whether he has them on just then. */
function settled(pace: Pace, f: Foothold): [Foothold] | undefined {
  if (f.bounce) return [f];
  for (const s of pace.springs) {
    const a = s.x === undefined ? -1 : pace.timeAt(s.x - BODY.half), b = s.left ?? a + SPRINGS.lasts, sure = PROOF.margin + 2 * STEP;
    if (f.land > a + sure && f.land < b - sure) return [{ ...f, bounce: { t: f.land, hold: 0, height: SPRINGS.high }, land: f.land + airTime(SPRINGS.high) }];
    if (f.land > a - sure && f.land < b + sure && f.hop.height) return undefined;
  }
  return [f];
}
/** Is the bounce, `e` early or late, in nobody's way? */
const bounces = (pace: Pace, near: Meeting[], f: Foothold, e: number): boolean => !f.bounce || hopPasses(pace, near, f.bounce.t + e, f.bounce.t + e, shifted(f.bounce, e), f.hics.map((t, i) => (i === f.hics.length - 1 ? t + e : t))); // a cone that heard him is early or late with him
/** Band F: the bouncy castle has everybody who gets there, however he does, and throws him out from its last spot, as high as nobody's taps make it. */
function offCastle(pace: Pace, { thing }: Meeting, from: Foothold): Foothold[] {
  const at = pace.timeAt(thing.x + CASTLE.spots[2]), height = CASTLE.floor + CASTLE.out, hop = { t: at - (airTime(height) - airTime(CASTLE.out)) / 2, hold: 0, height };
  return [{ land: hop.t + airTime(height), hop, press: hop.t, own: true, lid: at, hics: from.hics, before: from }];
}
/** And the revolving door: one tap while the arrow is lit, in the middle of that time, and he is out at the far side, rested. Nothing that he had in him comes out in there. */
function throughDoor(pace: Pace, { thing }: Meeting, from: Foothold): Foothold[] {
  const a = Math.max(0, pace.timeAt(thing.x + REVOLVE.lit[0])), b = pace.timeAt(thing.x + REVOLVE.lit[1]), out = pace.timeAt(thing.x + thing.w), t = (a + b) / 2;
  if (b - a < 0.06) return [];
  return [{ land: out, hop: { t: t + 0.05, hold: 0.1, height: 0 }, press: t - 0.05, own: false, hics: from.hics, before: from, ownAt: out + ownEvery(pace.xAt(out)) }];
}
/** The feather: three small ones, one after another, from the moment it is at his nose or from when he is down. Whoever holds it in then has none. Where nobody can tell which, there is no way through here. */
function pastFeather(pace: Pace, near: Meeting[], from: Foothold, margin: number): Foothold[] {
  const T = near[near.length - 1]!.from; if (from.pressed !== undefined) return [from];
  const own = from.ownAt ?? ownHicAt(pace, from.land), left = from.lid ?? from.hop.t;
  if (from.land > T) { if (left > T - margin) return from.press < T - margin && left > T + margin ? [from] : []; } // he was holding it in, or had let go of it: not nearly
  else if (own < T - margin) { const alone = byItself(pace, near, from, own); return alone ? pastFeather(pace, near, alone, margin) : []; } else if (own < T + margin) return [];
  let f = from;
  for (let i = 0, t = Math.max(T, from.land); i < FEATHER.times; i++, t = f.land + STEP) {
    const hop: Hop = { t, hold: 0, height: FEATHER.high };
    if (![-margin, 0, margin].every(e => hopPasses(pace, near, Math.min(f.land, t), t + e, shifted(hop, e), [...f.hics, t + e]))) return [];
    f = { land: t + airTime(FEATHER.high), hop, press: t, own: true, forced: true, hics: [...f.hics.slice(-2), t], before: f };
  }
  return [f];
}
/** His own hic at `own`, if nothing near is in its way. */
function byItself(pace: Pace, near: Meeting[], from: Foothold, own: number): Foothold | undefined {
  const hop: Hop = { t: own, hold: 0, height: HIC.low }, alone: Foothold = { land: own + airTime(HIC.low), hop, press: own, own: true, hics: [...from.hics.slice(-2), own], before: from };
  return near.slice(0, -1).every(m => m.to < own || m.from > alone.land || passes(pace, m, hop, () => false, alone.hics, near)) ? alone : undefined;
}
const before = (f: Foothold): Foothold => f.before ?? f;
const shifted = (h: Hop, e: number): Hop => ({ t: h.t + e, hold: h.hold && h.hold + e, height: h.hold ? hicHeight(h.hold + e) : h.height });

/** Many footholds are nearly the same. Keep a spread of them, the earliest first. */
export function spread(list: Foothold[]): Foothold[] {
  const seen = new Set<string>(), out: Foothold[] = [];
  for (const f of list.sort((a, b) => a.land - b.land)) {
    const id = `${Math.round(f.land / 0.06)}:${f.own ? 'own' : ''}`;
    if (!seen.has(id)) { seen.add(id); out.push(f); }
  }
  if (out.length <= KEEP) return out;
  return Array.from({ length: KEEP }, (_, i) => out[Math.round(i * (out.length - 1) / (KEEP - 1))]!);
}

export const startFoothold = (land: number, ownAt?: number): Foothold => ({ land, hop: { t: land - 1, hold: 0, height: 0 }, hics: [], own: true, press: land - 1, ownAt });
