// Searches for a way through. The generator uses it to test every street it makes, and the bot uses it to play.
// Because walking never changes speed, a plan is only: when does he leave the ground, and how high.
import { cos, sin } from './exact';
import { airTime, clamp, hicHeight, hopY, isLoud, lerp, ownEvery } from './physics';
import { boomAt, reaches } from './far-c';
import { molesRide, overWater } from './far-g';
import type { Pace } from './pace';
import { doorAt, steamAt } from './far-e';
import { spits } from './far-f';
import { ontoCars } from './band-h';
import { hangs, isPit, landedOn, type Thing } from './things';
import { letterHits } from './far-i';
import { NEON, ZEBRA, CRYSTAL, DRAWBRIDGE, MOLES, TORCH, WEDDING, DRUM, FILM, ROOFS, GEESE, BUCKET, ALARM, BALLOONS, BALL, BOOM, BIKES, BIN_SITS, BODY, CONE, CYCLIST, DOG, HIC, HOSE, LID, NOBODYS, PROOF, RUNS, SCAFFOLD, SPRINKLER, STEP, TRAMPOLINE, UNDERPASS, YAWN, CROSSING, FLOWERS, GATE, KITE, LEAD, MOWER, PRAM, SEESAW, SIZE, SOFA, WATCHMAN, stringAt, BUS, GARAGE, GNOMES, OTHER, STEAM, UNDERFOOT, FOUNTAIN, CASTLE, REVOLVE, FEATHER, SPRINGS } from './tuning';

/** Band C: which road he took at a scaffold, when, and where it ends. */
export interface Road { at: 'up' | 'low'; t: number; to: number; cars?: true }
/** One hop: he leaves the ground at t. */
export interface Hop { t: number; hold: number; height: number; part?: number; most?: number; /* band C: of what the hold would give; and no higher than this */ late?: number; /* band I: chewing gum: he let go so much sooner than he left the ground */ wind?: number; /* and what a leaf blower's wind leaves of it. That makes it lower, and not less loud */ bunch?: (h: Hop) => number | undefined; slow?: number } // bunch: band C, when this hop has the balloons in its hand, if it gets them. slow: from when on he comes down slower
/** How loud it is: as high as it would have been without the wind. */
const cry = (h: Hop): number => h.height / (h.wind ?? 1);
/** When his feet are down again after a hop, and how high they are at any moment of it. */
const downAt = (h: Hop): number => { const land = h.t + airTime(h.height); return h.slow === undefined ? land : h.slow + (land - h.slow) * BALLOONS.slower; };
const upAt = (h: Hop, t: number): number => hopY(h.height, (h.slow === undefined || t < h.slow ? t : h.slow + (t - h.slow) / BALLOONS.slower) - h.t);
const slowly = (h: Hop): Hop => { const at = h.bunch?.(h); return at === undefined ? h : { ...h, slow: Math.max(at, h.t + airTime(h.height) / 2) }; };
/**
 * Standing on the ground again after a hop, with nothing held. The bot also starts in the middle of things:
 * `ownAt` when his next own hic is not the usual time away, `pressed` when he is already holding.
 * `lid`: when he was thrown on by one of a row. `hop` is then the hop from the pavement that would look the same from there on.
 */
export interface Foothold { land: number; hop: Hop; hics: number[]; own: boolean; press: number; before?: Foothold; ownAt?: number; echo?: true; road?: Road; pressed?: number; lid?: number; forced?: boolean; quiet?: number; vague?: number; bounce?: Hop } // vague: band C, he had balloons, and lands so many seconds earlier than `land` at the soonest, by when he took them. So nobody knows exactly when his own hic comes, and no plan waits for it // bounce: band F, his spring shoes add this hop to the landing of `hop`, and `land` is the end of it. quiet: version 1.5, he has caught a yawn: until then he cannot hiccup, and a finger loads nothing // forced: a dog set it off; when exactly depends on what he did before
/** When Hik is at a thing: his front edge reaches it, his back edge leaves it. */
export interface Meeting { thing: Thing; from: number; to: number; heardAt?: number } // heardAt: a hic before now already set it off

/** When his own hic comes after a landing. It shortens a little on the way there. */
export function ownHicAt(pace: Pace, land: number, head = 0): number {
  let t = land + ownEvery(pace.xAt(land)) - head;
  for (let i = 0; i < 3; i++) t = land + ownEvery(pace.xAt(t)) - head;
  for (const b of pace.belts) if (b.calm && pace.xAt(land) < b.to && pace.xAt(t) >= b.from) t = pace.timeAt(b.to) + ownEvery(b.to); // band F: on a red carpet he has none, and then it is a whole wait
  return t;
}

/** When his next own hic comes out, from this foothold on. Band I: not while an owl has scared them out of him, or in the cold; and when the cold is over two come at once. With balloons in his hand: at the earliest. */
export function ownOf(pace: Pace, f: Foothold): number {
  let own = (f.ownAt ?? ownHicAt(pace, f.land)) - (f.vague ?? 0);
  for (const c of pace.calms) {
    const from = pace.calmFrom(c), to = from + c.lasts, up = f.lid ?? f.hop.t;
    if (own < from || (f.land >= to && !(c.two && up < to))) continue; // it has come before, or he came down after
    if (!c.two) own = Math.max(own, to + ownEvery(pace.xAt(to))); else if (f.quiet === undefined || f.quiet < to) own = Math.max(to, f.land);
  }
  return own + pace.stuck(f.land, own);
}
/** Is the hic that comes by itself at `own` the first of two? */
const firstOfTwo = (pace: Pace, f: Foothold, own: number): boolean => pace.calms.some(c => { const to = pace.calmFrom(c) + c.lasts; return !!c.two && (f.lid ?? f.hop.t) < to && Math.abs(own - Math.max(to, f.land)) < 1e-6; });
const holds = [0.1, 0.18, 0.26, 0.34, 0.42, 0.5, 0.58, 0.66, 0.74, 0.82, 0.9];
const KEEP = 14;
const JETS = BODY.half + FOUNTAIN.half; // band F: so near the middle of a jet he is in it
const CONE_LOOKS = 12; // both move; how often to look while they pass
const OWN = 0.02; // his own hic is exact, up to a step or two
const NOSE = 0.1; // metres that he may be nearer to somebody who walks too than reckoned: both go in steps, and what counts begins at the very nose of the dog, or the last of the geese
const CLOSE = 0.04; // landing this short before a thing is not a plan

export function meet(pace: Pace, thing: Thing, heardAt?: number): Meeting { return { ...times(pace, thing, heardAt), heardAt }; }
function times(pace: Pace, thing: Thing, heardAt?: number): Meeting {
  if (thing.id === 'neon') return { thing, from: pace.timeAt(thing.x + NEON.at[0] - 0.25 - BODY.half), to: pace.timeAt(thing.x + NEON.at[2] + 0.25 + BODY.half) };
  if (thing.id === 'gum') return { thing, from: pace.timeAt(thing.x), to: pace.timeAt(thing.x + thing.w) };
  if (thing.id === 'zebra') return { thing, from: pace.timeAt(thing.x + ZEBRA.legs - ZEBRA.hears - BODY.half), to: pace.timeAt(thing.x + ZEBRA.legs + ZEBRA.past) }; // band I: for as long as he is behind it
  if (thing.id === 'yawn') { const from = (heardAt ?? pace.timeAt(thing.x - YAWN.from - BODY.half)) + YAWN.tell; return { thing, from, to: from + YAWN.lasts }; } // from when it is catching until it is over
  if (thing.id === 'stairs') return { thing, from: pace.timeAt(thing.x), to: pace.timeAt(thing.x + thing.w) }; // band C: for as long as he is on them
  if (thing.id === 'cyclist') { const from = (heardAt ?? pace.timeAt(thing.x - BODY.half)) + CYCLIST.before; return { thing, from, to: from + (thing.w + 2 * BODY.half) / CYCLIST.faster }; } // while she is beside him. If she has rung, thing.x is where she is, and nobody needs it
  if (isPit(thing) || thing.id === 'sprinkler' || thing.id === 'cat' || thing.id === 'puddle' || thing.id === 'steam' || thing.id === 'cement' || thing.id === 'queue' || UNDERFOOT.includes(thing.id)) return { thing, from: pace.timeAt(thing.x), to: pace.timeAt(thing.x + thing.w) };
  const mover = RUNS[thing.id]; if (thing.id === 'gnomes') return { thing, from: pace.timeAt(thing.x - BODY.half), to: pace.timeAt(thing.x + thing.w) }; // to where their end throws him on
  if (thing.id === 'bus') return { thing, from: pace.timeAt(thing.x + BUS.doors[0] - BUS.half), to: pace.timeAt(thing.x + BUS.doors[1] + BUS.half) }; // from the one door to the other
  if (mover) return meetRunner(pace, thing, mover, thing.id === 'otherhik' ? OTHER.apart : undefined);
  if (thing.id === 'fountain') return { thing, from: pace.timeAt(thing.x + FOUNTAIN.at[0] - JETS), to: pace.timeAt(thing.x + FOUNTAIN.at[2] + JETS) }; // from the first jet to the last
  if (thing.id === 'feather') { const t = pace.timeAt(thing.x + FEATHER.at); return { thing, from: t, to: t }; }
  if (thing.id === 'dog') { const t = pace.timeAt(thing.x - DOG.barks - BODY.half); return { thing, from: t, to: t }; } // the moment it barks
  if (thing.id === 'flowers') { const t = pace.timeAt(thing.x + FLOWERS.at - 2 * STEP); return { thing, from: t, to: t }; } // the moment of the sneeze. What it does to him the pace knows
  if (thing.id === 'seesaw') return { thing, from: pace.timeAt(thing.x - BODY.half), to: pace.timeAt(thing.x + SEESAW.near + BODY.half) }; // its near end, where he comes down
  if (thing.id === 'drum') return { thing, from: pace.timeAt(thing.x - BODY.half), to: pace.timeAt(thing.x + DRUM.stars[2]) - 0.2 }; // band H: for as long as he can still come down on it before its last star
  if (thing.id === 'crossing') return { thing, from: pace.timeAt(thing.x + CROSSING.at - BODY.half), to: pace.timeAt(thing.x + CROSSING.at + CROSSING.wide + BODY.half) }; // where the bonnet is, when it is there
  if (thing.id === 'bucket') return { thing, from: pace.timeAt(thing.x - BODY.half) - PROOF.margin - OWN - STEP, to: pace.timeAt(thing.x + thing.w + BODY.half) }; // band C: from a little before, so that whoever comes down just in front of it is followed all the way under it
  if (thing.id === 'film') return { thing, from: pace.timeAt(thing.x + FILM.scene), to: pace.timeAt(thing.x + thing.w) }; // band H: for as long as the scene runs
  if (thing.id === 'pram') return { thing, from: pace.timeAt(thing.x - PRAM.hears - BODY.half), to: pace.timeAt(thing.x + thing.w + BODY.half) }; // for as long as the baby can hear him
  if (thing.id === 'balloons') return { thing, from: pace.timeAt(thing.x + BALLOONS.knot - BODY.reach), to: pace.timeAt(thing.x + BALLOONS.knot + BODY.reach) }; // band C: while they are within reach
  if (thing.id === 'scaffold' || thing.id === 'roofs') { const t = pace.timeAt(thing.x); return { thing, from: t, to: t }; } // band C: the moment he is at the foot of the plank
  if (thing.id === 'torch') return { thing, from: pace.timeAt(thing.x - TORCH.from), to: pace.timeAt(thing.x - TORCH.to) }; // band G: for as long as the light is on him
  if (thing.id === 'moles') return { thing, from: pace.timeAt(thing.x + MOLES.at[thing.next ?? 0]!), to: pace.timeAt(thing.x + MOLES.at[MOLES.at.length - 1]!) }; // band G: from the first to the last of them
  if (thing.id === 'drawbridge') return { thing, from: pace.timeAt(thing.x + DRAWBRIDGE.middle - DRAWBRIDGE.most / 2), to: pace.timeAt(thing.x + DRAWBRIDGE.middle + DRAWBRIDGE.most / 2) }; // band G: where there can be water
  if (thing.id === 'wedding') return { thing, from: pace.timeAt(thing.x + WEDDING.cake.at - BODY.half), to: pace.timeAt(thing.x + thing.w + BODY.half) }; // band G: the cake. Along the table it is as on the pavement
  if (thing.id === 'alarm') return { thing, from: pace.timeAt(thing.x - ALARM.hears - BODY.half), to: pace.timeAt(thing.x - BODY.half) }; // band C: for as long as it can hear him
  return { thing, from: pace.timeAt(thing.x - BODY.half), to: pace.timeAt(thing.x + thing.w + BODY.half) };
}
function meetRunner(pace: Pace, thing: Thing, { speed, startsAt }: { speed: number; startsAt: number }, apart?: number): Meeting { // apart: it is one moment, when they are so far from each other
  const start = Math.max(0, pace.timeAt(thing.x - startsAt - BODY.half)); // if she is on her way already, thing.x is where she is now
  const when = (x: number): number => { // both are moving; a few rounds settle it
    let t = start;
    for (let i = 0; i < 8; i++) t = pace.timeAt(x - speed * (t - start));
    return t;
  };
  if (apart !== undefined) { const t = when(thing.x - BODY.half - apart); return { thing, from: t, to: t }; }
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
  if (hop && Math.abs(hop.t - t) < 1e-6) return [cry(hop), cry(hop)];
  for (let f = chain; f; f = f.before) if (Math.abs(f.hop.t - t) <= PROOF.margin + 1e-6) return f.lid !== undefined ? [HIC.low, HIC.low] : f.own || !f.hop.hold ? [cry(f.hop) || HIC.low, cry(f.hop) || HIC.low] : [cry(shifted(f.hop, -PROOF.margin)), cry(shifted(f.hop, PROOF.margin))]; // with what an alarm, two shopping bags or a deck over his hat make of it
  return [HIC.low, HIC.low];
}
/** For how long the hic at t had him in the air, at the least and at the most: from the pavement, or thrown on by a lid, which takes longer. */
function flights(t: number, hop?: Hop): [least: number, most: number] {
  if (hop && Math.abs(hop.t - t) < 1e-6) return [airTime(hop.height), airTime(hop.height)];
  for (let f = chain; f; f = f.before) {
    if (f.lid !== undefined && Math.abs(f.lid - t) <= PROOF.margin + 1e-6) return [f.land - f.lid, f.land - f.lid];
    if (Math.abs(f.hop.t - t) <= PROOF.margin + 1e-6) { const [least, most] = f.own || !f.hop.hold ? [f.hop, f.hop] : [shifted(f.hop, -PROOF.margin), shifted(f.hop, PROOF.margin)], up = (h: Hop): number => (h.height ? downAt(h) - h.t : airTime(HIC.low)); return [up(least), up(most)]; }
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
/** Band C: how high the goose and her children are between two places, metres from her tail. turned: 0..1, her neck is flat. */
export const geeseUnder = (from: number, to: number, turned = 0): number => (to <= 0 || from >= SIZE.geese.w ? 0 : from < GEESE.long ? lerp(GEESE.neck, SIZE.geese.hi, turned) : GEESE.child);
/** Band C: how the window cleaner's bucket hangs, so long after its round began: radians, and where its middle is, metres from its front edge and up. `beat`: where in its round it began. */
export function bucketAt(beat: number, since: number): { angle: number; x: number; y: number } {
  const angle = BUCKET.swing * sin(Math.PI * 2 * (beat + since) / BUCKET.every);
  return { angle, x: SIZE.bucket.w / 2 + sin(angle) * BUCKET.rope, y: BUCKET.hook - cos(angle) * BUCKET.rope };
}
/** Does it touch somebody whose middle is so far from its front edge, whose feet are at y, and who is so tall? */
export const bucketHits = (at: { x: number; y: number }, x: number, y: number, tall: number): boolean => Math.abs(at.x - x) < BODY.half + BUCKET.half && y < at.y + BUCKET.tall && y + tall > at.y - BUCKET.tall;
/** Is a robot mower out on the pavement, so long after its round began? `beat`: where in its round it began. */
export const mowing = (beat: number, since: number): boolean => since >= 0 && (beat + since) % (MOWER.in + MOWER.out) >= MOWER.in;
/** How high a bin is, so long after a hic woke it. */
export const sitting = (lying: number, t: number): number => lerp(lying, BIN_SITS.high, clamp(t / BIN_SITS.time));

/** Does this path through the air, or along the ground without a hop, get past one thing? */
function passes(pace: Pace, m: Meeting, hop: Hop | undefined, held: (t: number) => boolean, hics: number[], near: readonly Meeting[]): boolean {
  const { thing, from, to, heardAt } = m;
  const y = (t: number): number => (hop ? upAt(hop, t) : 0);
  if (thing.id === 'blower' || thing.id === 'stairs' || thing.id === 'squeak' || thing.id === 'letterbox' || thing.id === 'leaves') return true; // band B: nor are these
  if (thing.id === 'pigeons' || thing.id === 'springs' || thing.id === 'castle' || thing.id === 'revolving' || thing.id === 'feather' || thing.id === 'carpet' || thing.id === 'dog' || thing.id === 'yawn' || thing.id === 'flowers' || thing.id === 'balloons' || thing.id === 'scaffold' || thing.id === 'roofs' || thing.id === 'otherhik' || thing.id === 'moles' || NOBODYS.includes(thing.id)) return true; // they are in nobody's way
  if (thing.id === 'neon') { // band I: wherever each letter is while he goes by. A little before and after, too: a step is a step
    const began = m.heardAt ?? pace.timeAt(thing.x - NEON.wakes - BODY.half);
    for (let t = from - PROOF.margin; t < to + PROOF.margin + STEP; t += 2 * STEP) for (const d of [-3 * STEP, 0, 3 * STEP]) if (letterHits(thing.beat ?? 0, t - began + d, pace.xAt(t + d / 2) - thing.x, y(t), BODY.stand) !== undefined) return false;
    return true;
  }
  if (thing.id === 'gum') return !hop || Math.abs(downAt(hop) - to) > 2 * PROOF.margin; // band I: he may tread in it or not, but it has to be told which: nobody plans to come down on its far edge
  if (thing.id === 'zebra') return !hics.some(t => t > from - PROOF.margin && t < to + PROOF.margin); // not one, of any kind

  if (thing.id === 'alarm') return heardAt !== undefined || !hop || !isLoud(cry(hop) + 0.02) || hop.t < from - STEP || hop.t > to + STEP; // band C: nothing loud where it can hear. (Once it is off, it is off.)
  if (thing.id === 'beachball') return thing.tall ? [from, (from + to) / 2, to].every(t => y(t) + BODY.stand < BALL.high - 0.08) : y(from) > BALL.top && y(to) > BALL.top; // band C: under the high one, on his feet or in a small hop, and over the low one
  if (thing.id === 'drawbridge') { // band G: never with his feet down where there is water then, nor a little before or after
    const up = hop ? hop.t : Infinity, down = hop ? downAt(hop) : -Infinity;
    for (let t = from - 4 * STEP; t < to + 4 * STEP; t += 2 * STEP) if ((t <= up + STEP || t >= down - STEP) && overWater(thing.beat ?? 0, pace.xAt(t) - thing.x)) return false;
    return true;
  }
  if (thing.id === 'crystal') { // band G: nothing loud where the shop can hear it; or over the shopkeeper, if he has the time to come out
    const over = y(from) > thing.hi && y(to) > thing.hi;
    if (over || thing.stands === false) return true;
    if (thing.stands) return false;
    const stays = (t: number): boolean => thing.x - pace.xAt(t + flights(t, hop)[0] - PROOF.margin) - BODY.half < CRYSTAL.room;
    return m.heardAt !== undefined ? stays(m.heardAt) : hics.every(t => !heard(pace, thing, t, CRYSTAL.hears + CRYSTAL.spare) || !isLoud(heights(t, hop)[1] + 0.02) || stays(t));
  }
  if (thing.id === 'wedding') return y(from) > WEDDING.cake.hi && y(to) > WEDDING.cake.hi; // band G
  if (thing.id === 'boom') { // band C: up for as long as he is under it, or his knees bent; and on his feet either way
    if (hop && hop.t < to && downAt(hop) > from) return false;
    return (held(from) && held(to)) || [-0.05, 0.25, 0.5, 0.75, 1.05].every(k => boomAt(thing.beat ?? BOOM.beats.down, (BOOM.wakes + (thing.w + 2 * BODY.half) * k) / BOOM.pace).up >= 1);
  }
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
  if (thing.id === 'cyclist' || thing.id === 'torch') return !hop || downAt(hop) < from || hop.t > to; // on his feet for as long as she is beside him
  if (thing.id === 'puddle') { const land = hop ? downAt(hop) : -Infinity; return land < from - OWN || land > to + OWN; } // walk through it, hop over it, but never come down in it: the slide is nobody's plan
  if (thing.id === 'pram' || thing.id === 'film') return !hics.some(t => t > from - PROOF.margin && t < to + PROOF.margin && isLoud(heights(t, hop)[1])); // nothing loud while it can hear him, also when a thumb is a moment late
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
  if (isPit(thing) || thing.id === 'cement' || thing.id === 'queue') return !!hop && hop.t < from && downAt(hop) > to; // wet cement does not end a walk, but it costs time that no plan has: over it, like a hole
  if (thing.id === 'sprinkler') { // dry whenever his feet are on that part of the pavement, and a little before and after: walking cannot be early or late, but a step is a step
    const began = m.heardAt ?? pace.timeAt(thing.x - SPRINKLER.wakes - BODY.half), up = hop ? hop.t : Infinity, down = hop ? downAt(hop) : -Infinity;
    for (let t = from - PROOF.margin; t < to + PROOF.margin + STEP; t += 2 * STEP) if ((t <= up || t >= down) && spraying(thing.beat ?? 0, t - began + 2 * STEP)) return false;
    for (let t = from - PROOF.margin; t < to + PROOF.margin + STEP; t += 2 * STEP) if ((t <= up || t >= down) && spraying(thing.beat ?? 0, t - began - 2 * STEP)) return false;
    return true;
  }
  if (thing.id === 'lead') { // over the dog, over the lead, over her: each at the moment when he is above it
    for (let t = from - 2 * STEP; t <= to + 3 * STEP; t += 2 * STEP) { const front = (t - from) / (to - from) * (thing.w + 2 * BODY.half); if (y(t) <= leadUnder(front - 2 * BODY.half - NOSE, front + NOSE)) return false; }
    return true;
  }
  if (thing.id === 'geese') { // over the whole family, with her neck up
    for (let t = from - 2 * STEP; t <= to + 3 * STEP; t += 2 * STEP) { const front = (t - from) / (to - from) * (thing.w + 2 * BODY.half); if (y(t) <= geeseUnder(front - 2 * BODY.half - NOSE, front + NOSE)) return false; }
    return true;
  }
  if (thing.id === 'bucket') { // wherever it is while he goes by: over his hat, over his bent knees, or somewhere else. A little before and after, too: a step is a step
    const began = m.heardAt ?? pace.timeAt(thing.x - BUCKET.wakes - BODY.half);
    for (let t = from - PROOF.margin; t < to + PROOF.margin + STEP; t += 2 * STEP) for (const d of [-2 * STEP, 2 * STEP]) if (bucketHits(bucketAt(thing.beat ?? 0, t - began + d), pace.xAt(t) - thing.x, y(t), held(t) ? BODY.held : BODY.stand)) return false;
    return true;
  }
  if (thing.id === 'mower') { // over it whenever it is out while he is there, and a little before and after: he cannot walk early or late
    const began = m.heardAt ?? pace.timeAt(thing.x - MOWER.wakes - BODY.half);
    for (let t = from - PROOF.margin; t < to + PROOF.margin + STEP; t += 2 * STEP) if (y(t) <= thing.hi && (mowing(thing.beat ?? 0, t - began + 2 * STEP) || mowing(thing.beat ?? 0, t - began - 2 * STEP))) return false;
    return true;
  }
  if (thing.id === 'bus') { // band D: nothing big under its roof, and no hiccup of any kind that would have a door shut while he is at it. Each may have come a moment early or late
    const spare = PROOF.margin + 2 * STEP, at = (d: number): number => pace.timeAt(thing.x + d), top = hop ? clamp(hop.t + airTime(hop.height) / 2, at(BUS.doors[0] - BUS.half), at(BUS.doors[1] + BUS.half)) : 0;
    if (hop && y(top) > BUS.head) return false;
    const near = [...(m.heardAt === undefined ? [] : [m.heardAt]), ...hics.filter(t => { const front = pace.xAt(t) + BODY.half; return front > thing.x - BUS.hears - BUS.spare && front < thing.x + thing.w + 2 * BODY.half; })];
    return BUS.doors.every(d => near.every(t => t + BUS.warn - spare > at(d + BUS.half) || t + BUS.warn + BUS.shut + spare < at(d - BUS.half)));
  }
  if (thing.id === 'steam') { // band D: over it while it puffs, or on it while it does not; and nobody lets go on it: what comes of that is a surprise
    const began = m.heardAt ?? pace.timeAt(thing.x - STEAM.wakes - BODY.half), near = 2 * BODY.half + 0.1, puffs = (t: number): boolean => [-2 * STEP, 2 * STEP].some(e => steamAt(thing.beat ?? 0, t - began + e).on);
    for (let t = from - PROOF.margin; t < to + PROOF.margin + STEP; t += 2 * STEP) if (y(t) <= 0 && puffs(t)) return false;
    return !hics.some(t => { const x = pace.xAt(t); return x > thing.x - near && x < thing.x + thing.w + near; });
  }
  if (thing.id === 'gnomes') { // band D: the first has gone before he is there, and then they fall as fast as he walks
    const ready = from - GNOMES.each - PROOF.margin;
    return (m.heardAt ?? Infinity) <= ready || hics.some(t => t <= ready && heard(pace, thing, t, GNOMES.hears - GNOMES.spare));
  }
  if (thing.id === 'garage') { // band D: on his feet, and the door high enough for how he stands, all the way through and a step before and after
    const began = m.heardAt ?? pace.timeAt(thing.x - GARAGE.wakes - BODY.half);
    for (let t = from - 2 * STEP; t < to + 3 * STEP; t += 2 * STEP) if (y(t) > 0 || doorAt(thing.beat ?? 0, t - began).gap < (held(t) ? GARAGE.duck : GARAGE.walk)) return false;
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
  const land = downAt(hop), held = (t: number): boolean => t >= press + BODY.duckTime && t <= hop.t - (hop.late ?? 0);
  return near.every(m => landedOn(m.thing) || m.to < since || m.from > land || passes(pace, m, hop, held, hics, near));
}

/** When his feet come down on the lid of m, if this hop brings them there. */
function comesDown({ thing, from, to }: Meeting, hop: Hop): number | undefined {
  if (hop.height < thing.hi) return undefined;
  const top = hop.t + airTime(hop.height) / 2, down = top + Math.sqrt(2 * (hop.height - thing.hi) / HIC.gravity), front = upAt(hop, from);
  if (from < top) return front > thing.hi && down <= to ? down : undefined;
  return down > to ? undefined : down >= from ? down : front > thing.hi - LID.grace / 2 ? from : undefined;
}
/** From a lid at `at` he flies on, untouched. */
function thrown(f: Foothold, down: number, { id, hi, x }: Thing, pace: Pace): Foothold {
  const at = id === 'drum' ? pace.timeAt(x + DRUM.stars[2]) /* band H: it carries him to its last star, wherever he came down */ : down + (id === 'sofa' ? SOFA.carry : 0) /* a sofa carries him first, at his own pace, and throws him on when it is put down */, up = id === 'drum' ? DRUM.throws[0] : id === 'trampoline' ? TRAMPOLINE.throws : LID.plain, height = hi + up, hop = { t: at - (airTime(height) - airTime(up)) / 2, hold: 0, height };
  return { land: hop.t + airTime(height), hop, press: hop.t, own: true, lid: at, hics: id === 'cone' || id === 'trampoline' || id === 'drum' ? f.hics : [...f.hics.slice(-2), at], before: f, road: f.road };
}

/**
 * Every useful place to stand after getting past the last meeting of `near`, starting from `from`.
 * `margin`: a release this much early or late must also work.
 * `airHold`: he may start holding before he lands. The generator does not count on it.
 */
export function past(pace: Pace, near: Meeting[], from: Foothold, margin: number, airHold = false): Foothold[] {
  const was = chain; chain = from; let found: Foothold[];
  try { found = pastOne(pace, near, from, margin, airHold); } finally { chain = was; }
  const { thing } = near[near.length - 1]!;
  return thing.id === 'balloons' ? found.flatMap(f => (f === from && from.land < near[near.length - 1]!.from ? [f] : take(pace, thing, f, margin))) : found.flatMap(f => { // and a hop over what stands right behind them may begin while they are still within reach (over the hole at 1962 m, seed 29)
    const m = f === from || f.lid !== undefined || f.hop.bunch ? undefined : near.find(n => n.thing.id === 'balloons' && f.hop.t < n.to && f.land > n.from);
    return m ? take(pace, m.thing, f, margin).filter(q => q === f || [-margin, 0, margin].every(e => hopPasses(pace, near, before(q).land, q.press, shifted(q.hop, e), q.hics))) : [f];
  });
}
/** Band C: a hop past the balloons. If it takes them, he comes down later. Where it cannot be told whether it does, there is no way through here. */
function take(pace: Pace, thing: Thing, f: Foothold, margin: number): Foothold[] {
  if (f.hop.bunch || f.lid !== undefined) return [f];
  const bunch = (h: Hop): number | undefined => { for (let t = Math.max(h.t, pace.timeAt(thing.x + BALLOONS.knot - BODY.reach)), end = Math.min(h.t + airTime(h.height), pace.timeAt(thing.x + BALLOONS.knot + BODY.reach)); t < end; t += STEP) if (reaches(thing.x, pace.xAt(t), hopY(h.height, t - h.t))) return t; return undefined; };
  const hop: Hop = { ...f.hop, bunch }, all = (f.own ? [-OWN, 0, OWN] : [-margin, 0, margin]).map(e => shifted(hop, e)), got = all.filter(h => h.slow !== undefined).length;
  return got === 0 ? [f] : got < all.length ? [] : [{ ...f, hop: slowly(hop), land: Math.max(...all.map(downAt)), vague: Math.max(...all.map(downAt)) - Math.min(...all.map(downAt)) }];
}
/** Band D: past the gnomes. Whoever is on their backs at the end of them is thrown on from there, like from a lid; whoever is in the air then is not. Where it cannot be told, there is no way through here; and nobody plans to be holding there. */
function pastOne(pace: Pace, near: Meeting[], from: Foothold, margin: number, airHold: boolean): Foothold[] {
  const { thing, to } = near[near.length - 1]!, all = plainWays(pace, near, from, margin, airHold);
  if (thing.id !== 'gnomes') return all;
  return all.flatMap(f => (f.land > to + margin + STEP ? [f] : f.pressed !== undefined || f.land > to - margin - STEP || ownOf(pace, f) < to + margin ? [] : [thrown(f, to, { ...thing, hi: GNOMES.ramp }, pace)]));
}
function plainWays(pace: Pace, near: Meeting[], from: Foothold, margin: number, airHold: boolean): Foothold[] {
  const now = near[near.length - 1]!, out: Foothold[] = [];
  if (now.thing.level && now.thing.level !== from.road?.at) return [from]; // band C: it stands on the other road
  if (now.thing.id === 'scaffold') return pastScaffold(pace, near, from, margin, airHold);
  if (now.thing.id === 'roofs') { const was = chain; chain = from; try { return pastCars(pace, near, from, margin, airHold); } finally { chain = was; } }
  if (near.some(m => m.thing.level && m.thing.level !== from.road?.at)) near = near.filter(m => !m.thing.level || m.thing.level === from.road?.at);
  const early = (f: Foothold): number[] => (f.own && f.lid === undefined && !f.forced ? [-OWN, 0, OWN] : [-margin, 0, margin]);
  const still = (): boolean => false;
  if (now.thing.id === 'springs') return from.land < now.from && now.from - from.land < margin + 2 * STEP ? [] : settled(pace, from) ?? []; // on his feet, or while he is in the air: not just as he lands
  if (now.thing.id === 'dog') return pastDog(pace, near, from, margin, airHold);
  if (now.thing.id === 'moles') return pastMoles(pace, near, from, margin, airHold);
  if (now.thing.id === 'film') return [from]; // band H: nothing of it is passed. That nothing loud comes out in the scene is asked of every hop (passes)
  if (now.thing.id === 'fog') return [from]; // it is nothing. What stands in it comes next
  if (now.thing.id === 'otherhik') return pastOther(pace, near, from, margin, airHold);
  if (now.thing.id === 'blower') return [from]; // band C: nothing of it is passed. What stands in its wind, or behind it, is hopped from wherever that can be done, and pace.part() knows how high
  if (now.thing.id === 'yawn' || now.thing.id === 'stairs') return pastYawn(pace, near, from, margin);
  if (now.thing.id === 'castle') return offCastle(pace, now, from);
  if (now.thing.id === 'revolving') return throughDoor(pace, now, from);
  if (now.thing.id === 'feather') return pastFeather(pace, near, from, margin);
  if (now.thing.id === 'carpet') return pastCarpet(pace, near, from, margin);
  const edge = now.thing.id === 'puddle' || now.thing.id === 'cyclist' || now.thing.id === 'gum' || now.thing.id === 'torch' ? margin + OWN : 0; // version 1.5: what is walked past, but must not be landed in. Down just before it is down in it, if he let go a little late: so that landing has to stand the test as well
  if (from.land >= now.from - edge) { // he is still in the air from the last one, and it was checked against everything near
    const { lid, hop } = from, since = lid ?? before(from).land, hics = lid === undefined ? before(from).hics : from.hics;
    if (!early(from).every(e => hopPasses(pace, near, since, from.press, shifted(hop, e), lid === undefined ? [...hics, hop.t + e] : hics) && bounces(pace, near, from, e))) return out;
    if (now.thing.id === 'bucket' && !early(from).every(e => passes(pace, now, shifted(hop, e), still, hics, near))) return out; // band C: it is long, and it is still coming when he has landed under it
    if (landedOn(now.thing)) {
      const at = comesDown(now, hop);
      return at !== undefined && early(from).every(e => comesDown(now, shifted(hop, e)) !== undefined) ? [thrown(from, at, now.thing, pace)] : out;
    }
    return [now.thing.startles && now.to < from.land && from.pressed === undefined ? { ...from, ownAt: from.land + HIC.afterEvery } : from];
  }
  const own = from.pressed !== undefined ? Infinity : ownOf(pace, from), due = own - pace.stuck(from.land, own); // due: band I, with chewing gum it is on its way a little before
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
    if (from.pressed === undefined && (press < soonest || t < from.land + PROOF.settle || press > due - margin) || hold < 0.02 || hold > HIC.limit - margin) return;
    if (Math.abs(hold - HIC.bigFrom) < margin + 2 * STEP) return; // a big one or not? Nobody can be asked to know
    if (pace.loads.length && pace.part(t - margin - STEP) !== pace.part(t + margin + STEP)) return; // with the bags or without? Nobody can be asked to know
    if (from.quiet !== undefined && (from.pressed === undefined ? press : t - margin) < from.quiet) return; // he is yawning
    if (from.road?.at === 'up' && !from.road.cars && from.pressed === undefined && press < from.road.t + margin + STEP && t > from.road.t - margin - STEP) return; // with his knees bent at the foot of the plank he would have gone under it
    if (now.thing.id === 'cyclist' && from.pressed === undefined && press < now.from - CYCLIST.before + CYCLIST.notice) return; // nobody knows about her until she rings
    if (!pace.told(t, margin)) return; // band I: before the two come, or has he swallowed them? Nor that
    if (!pace.sure(t, margin)) return; // band C: in the wind or not? Nobody can be asked to know
    if (!pace.clean(from.land, t, margin)) return; // band I: is there gum under his shoe by then?
    const late = pace.stuck(from.land, t) || undefined, hop = shifted({ t: t + (late ?? 0), late, hold, height: 0, part: pace.part(t), most: roof(pace, from, t), wind: pace.wind(t) }, 0), row = landedOn(now.thing); t = hop.t;
    for (const e of margin ? [0, -margin, margin] : [0]) {
      const h = shifted(hop, e);
      if (!hopPasses(pace, near, from.land, press, h, [...from.hics, h.t]) || row && comesDown(now, h) === undefined) return;
    }
    if (row) {
      const at = comesDown(now, hop)!;
      out.push(thrown({ land: at, hop, press, own: false, hics: [...from.hics.slice(-2), t], before: from, road: from.road }, at, now.thing, pace));
      return;
    }
    const land = t + airTime(hop.height), started = near.some(m => m.thing.startles && m.to > t && m.to < land);
    const [next] = settled(pace, back(pace, { land, hop, press, own: false, hics: [...from.hics.slice(-2), t], before: from, road: from.road, ownAt: started ? land + HIC.afterEvery : undefined }, t)) ?? [];
    if (!next || (next.bounce && ![0, -margin, margin].every(e => bounces(pace, near, next, e)))) return;
    if (next.land > now.from || walksPast(next, ownOf(pace, next))) out.push(next);
  };
  if (hangs(now.thing) || now.thing.id === 'zebra' || now.thing.id === 'plank' || now.thing.id === 'bubble' || now.thing.id === 'cyclist' || now.thing.id === 'torch' || now.thing.id === 'watchman') { // held in until it is behind him; or under his pole, once it is up
    for (let t = now.to + margin + STEP; t < now.to + 0.4; t += 0.08)
      if (from.pressed !== undefined) tryHop(t - from.pressed, t);
      else for (let press = now.from - BODY.duckTime - margin - STEP; press > t - HIC.limit; press -= 0.12) tryHop(t - press, t);
  }
  const earliest = now.thing.id === 'bikes' ? pace.timeAt(now.thing.x - BODY.half - BIKES.hears) : now.thing.id === 'bus' ? now.from - BUS.warn - BUS.shut - 0.5 : now.thing.id === 'gnomes' ? pace.timeAt(now.thing.x - BODY.half - GNOMES.hears) : now.thing.id === 'gate' ? pace.timeAt(now.thing.x - BODY.half - GATE.hears) : now.from - airTime(HIC.high);
  for (let t = from.pressed === undefined ? Math.max(earliest, from.land + PROOF.settle) : Math.max(0, from.land); t < now.from; t += 0.04)
    for (const hold of from.pressed === undefined ? holds : [t - from.pressed]) tryHop(hold, t);

  if (own < now.to && pace.sure(own, OWN) && pace.told(own, margin, true) && pace.clean(from.land, due, margin) && !from.vague) { // or leave him alone and let his own hic come
    const wind = pace.wind(own), height = wind * Math.min(roof(pace, from, own) ?? Infinity, from.echo ? UNDERPASS.height * pace.part(own) : pace.ownHeight(own)), hop = { t: own, hold: 0, height, wind }, [alone] = settled(pace, echoed(pace, from, { land: own + airTime(height), hop, press: own, own: true, hics: [...from.hics.slice(-2), own], before: from, road: from.road }, own)) ?? [];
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
  const T = near[near.length - 1]!.from, out: Foothold[] = [], pressed = from.pressed, own = pressed !== undefined ? Infinity : ownOf(pace, from);
  const soonest = Math.max(0, (airHold ? from.lid ?? from.hop.t : from.land) + PROOF.settle);
  const forced = (at: number): void => {
    const wind = pace.wind(at), height = wind * Math.min(roof(pace, from, at) ?? Infinity, pace.ownHeight(at)), hop: Hop = { t: at, hold: 0, height, wind };
    if (!pace.sure(at, margin)) return;
    if ([-margin, 0, margin].every(e => hopPasses(pace, near, Math.min(from.land, at), at + e, shifted(hop, e), [...from.hics, at + e]))) out.push({ land: at + airTime(height), hop, press: at, own: true, forced: true, hics: [...from.hics.slice(-2), at], before: from, road: from.road });
  };
  const hopAt = (hold: number, t: number): Foothold | undefined => { // a hic that he lets go himself, at t, with his feet on the pavement
    if (hold < 0.02 || hold > HIC.limit - margin || Math.abs(hold - HIC.bigFrom) < margin + 2 * STEP || t < from.land + (pressed === undefined ? PROOF.settle : 0)) return undefined;
    if (!pace.sure(t, margin)) return undefined;
    const hop = shifted({ t, hold, height: 0, part: pace.part(t), most: roof(pace, from, t), wind: pace.wind(t) }, 0);
    for (const e of margin ? [0, -margin, margin] : [0]) if (!hopPasses(pace, near, from.land, t - hold, shifted(hop, e), [...from.hics, t + e])) return undefined;
    return { land: t + airTime(hop.height), hop, press: t - hold, own: false, hics: [...from.hics.slice(-2), t], before: from, road: from.road };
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
  else if (own < T - margin && pace.sure(own, OWN) && !from.vague) { // his own comes first, and what the bark does depends on where that leaves him
    const wind = pace.wind(own), height = wind * Math.min(roof(pace, from, own) ?? Infinity, from.echo ? UNDERPASS.height * pace.part(own) : pace.ownHeight(own)), hop: Hop = { t: own, hold: 0, height, wind }, alone: Foothold = echoed(pace, from, { land: own + airTime(height), hop, press: own, own: true, hics: [...from.hics.slice(-2), own], before: from, road: from.road }, own);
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
  const { from: Y0, to: Y1 } = near[near.length - 1]!, own = from.pressed !== undefined ? Infinity : ownOf(pace, from);
  const calm = (f: Foothold): Foothold => ({ ...f, echo: undefined, vague: undefined, ownAt: Y1 + ownEvery(pace.xAt(Y1)), quiet: Y1, pressed: f.pressed === undefined ? undefined : Math.max(f.pressed, Y1) });
  if (from.land >= Y0 || own > Y0 + margin) return [calm(from)];
  if (own > Y0 - margin || !pace.sure(own, OWN) || from.vague) return [];
  const wind = pace.wind(own), height = wind * Math.min(roof(pace, from, own) ?? Infinity, from.echo ? UNDERPASS.height * pace.part(own) : pace.ownHeight(own)), hop: Hop = { t: own, hold: 0, height, wind }, alone: Foothold = echoed(pace, from, { land: own + airTime(height), hop, press: own, own: true, hics: [...from.hics.slice(-2), own], before: from, road: from.road }, own);
  return near.slice(0, -1).every(m => m.to < own || m.from > alone.land || passes(pace, m, hop, () => false, alone.hics, near)) ? pastYawn(pace, near, alone, margin) : [];
}
/**
 * Band G, molehills: the first one that comes up while his feet are on the pavement takes him, and from there it is one ride to the end, over whatever is behind the last. If he is in the air by himself when one comes up, the next may have him.
 * Where it cannot be told which one it will be, there is no way through here. `deep`: he has already hopped once before them; that is enough.
 */
function pastMoles(pace: Pace, near: Meeting[], from: Foothold, margin: number, airHold: boolean, deep = false): Foothold[] {
  const { thing } = near[near.length - 1]!, first = thing.next ?? 0, when = MOLES.at.map(d => pace.timeAt(thing.x + d)), others = near.slice(0, -1), sure = margin + OWN, last = when[when.length - 1]!;
  const ride = (i: number, y = 0): Foothold[] => { const { at, t, height } = molesRide(when, i, y), hop: Hop = { t, hold: 0, height }; return [{ land: t + airTime(height), hop, press: t, own: true, lid: at, hics: from.hics, before: from, road: from.road, pressed: from.pressed }]; };
  if (thing.riding && !from.before) return ride(first, MOLES.top);
  const i = when.findIndex((t, k) => k >= first && t > from.land);
  if (i < 0) return from.land > last + sure ? [from] : [];
  if (when[i]! < from.land + sure || (i > first && when[i - 1]! > from.land - (from.vague ?? 0) - sure)) return []; // down just as one comes up?
  const own = from.pressed !== undefined ? from.pressed + HIC.limit : ownOf(pace, from), out: Foothold[] = [], T = when[i]!;
  if (own > T + sure) out.push(...ride(i));
  else if (own < T - sure && from.pressed === undefined) { // his own comes first
    const alone = byItself(pace, near, from, own); if (alone) out.push(...pastMoles(pace, near, alone, margin, airHold, deep));
  }
  if (deep || from.pressed !== undefined) return out;
  const soonest = Math.max(0, (airHold ? from.lid ?? from.hop.t : from.land) + PROOF.settle);
  for (let t = Math.max(T - 2, from.land + PROOF.settle); t < T - sure; t += 0.08) for (const hold of [0.1, 0.34, 0.74]) { // or a hic of his own choosing before them
    if (t - hold < soonest || t - hold > own - margin || !pace.sure(t, margin) || t - hold < (from.quiet ?? -9)) continue;
    const hop = shifted({ t, hold, height: 0, part: pace.part(t), most: roof(pace, from, t), wind: pace.wind(t) }, 0);
    if ((margin ? [0, -margin, margin] : [0]).every(e => hopPasses(pace, others, from.land, t - hold, shifted(hop, e), [...from.hics, t + e]))) out.push(...pastMoles(pace, near, { land: t + airTime(hop.height), hop, press: t - hold, own: false, hics: [...from.hics.slice(-2), t], before: from, road: from.road }, margin, airHold, true));
  }
  return out;
}
/**
 * Band D: another Hik. They meet at one moment, T, and hiccup together, unless he is in the air by then. Holding: as high as he has loaded, at T, so the thumb chooses the height and not the moment (letting go a little before T is only a hop a little sooner, and after T there is nothing left to let go).
 * On his feet with nothing held: a small one. Where it cannot be told whether he has just come down or not, there is no way through here.
 */
function pastOther(pace: Pace, near: Meeting[], from: Foothold, margin: number, airHold: boolean, deep = false): Foothold[] {
  const T = near[near.length - 1]!.from, out: Foothold[] = [], { pressed } = from, own = pressed !== undefined ? Infinity : ownOf(pace, from);
  if (from.quiet !== undefined && T < from.quiet + margin) return T < from.quiet - margin ? [from] : [];
  if (from.land >= T + margin) { const { lid, hop } = from, since = lid ?? before(from).land; return hopPasses(pace, near, since, from.press, hop, from.hics) ? [from] : out; }
  if (from.land > T - margin - STEP) return out;
  const soonest = Math.max(0, (airHold ? from.lid ?? from.hop.t : from.land) + PROOF.settle), last = Math.min(own, T);
  const height = own <= T ? pace.ownHeight(last) : HIC.low; // a car alarm makes his own twice as high
  const alone = { t: last, hold: 0, height }, ownHop: Foothold = { land: last + airTime(height), hop: alone, press: last, own: true, hics: [...from.hics.slice(-2), last], before: from };
  if (pressed === undefined && (own > T + margin || (pace.sure(own, OWN) && !from.vague)) && !(height !== HIC.low && own > T - margin) && [-OWN, 0, OWN].every(e => hopPasses(pace, near, from.land, last + e, shifted(alone, e), [...from.hics, last + e]))) { // left alone: his own, or the one they share
    if (ownHop.land > T + margin || own > T) out.push(ownHop); else if (ownHop.land < T - margin && !deep) out.push(...pastOther(pace, near, ownHop, margin, airHold, true));
  }
  const tryIt = (hold: number, t: number): void => { // he lets go at t, or they do it for him at T
    const press = t - hold;
    if (hold - margin < 0.02 || hold > HIC.limit - margin || Math.abs(hold - HIC.bigFrom) < margin + 2 * STEP || (pressed === undefined && (press < soonest || press > own - margin - STEP)) || t < from.land + (pressed === undefined ? PROOF.settle : 0)) return;
    for (const h of [shifted({ t, hold, height: 0 }, 0), shifted({ t, hold, height: 0 }, -margin), t + margin < T ? shifted({ t, hold, height: 0 }, margin) : { t, hold: hold - margin, height: hicHeight(hold - margin) }]) if (!hopPasses(pace, near, from.land, h.t - h.hold, h, [...from.hics, h.t])) return;
    const hop = shifted({ t, hold, height: 0 }, 0), land = t + airTime(hop.height), f: Foothold = { land, hop, press, own: false, hics: [...from.hics.slice(-2), t], before: from };
    if (land > T + 2 * margin + STEP) out.push(f); else if (land < T - 2 * margin - STEP && !deep) out.push(...pastOther(pace, near, f, margin, airHold, true));
  };
  for (const hold of pressed === undefined ? holds : [T - pressed]) tryIt(hold, T);
  for (let t = pressed === undefined ? soonest : Math.max(0, from.land); t < T - margin - STEP; t += 0.08) for (const hold of pressed === undefined ? holds : [t - pressed]) tryIt(hold, t);
  return out;
}
/** Band F: his own hic comes before he is on the red carpet, or a whole wait after it. Where nobody can tell which, there is no way through here. */
function pastCarpet(pace: Pace, near: Meeting[], from: Foothold, margin: number): Foothold[] {
  const now = near[near.length - 1]!, own = from.pressed !== undefined ? Infinity : ownOf(pace, from);
  if (from.land >= now.to || from.pressed !== undefined) return [from];
  if (from.land >= now.from || own > now.from + margin) return [{ ...from, echo: undefined, vague: undefined, ownAt: now.to + ownEvery(pace.xAt(now.to)) }];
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
  const own = ownOf(pace, from), left = from.lid ?? from.hop.t;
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
  if (from.vague || !pace.sure(own, OWN)) return undefined;
  const wind = pace.wind(own), height = wind * Math.min(roof(pace, from, own) ?? Infinity, from.echo ? UNDERPASS.height * pace.part(own) : pace.ownHeight(own)), hop: Hop = { t: own, hold: 0, height, wind }, alone: Foothold = echoed(pace, from, { land: own + airTime(height), hop, press: own, own: true, hics: [...from.hics.slice(-2), own], before: from, road: from.road }, own);
  return near.slice(0, -1).every(m => m.to < own || m.from > alone.land || passes(pace, m, hop, () => false, alone.hics, near)) ? alone : undefined;
}
const before = (f: Foothold): Foothold => f.before ?? f;
const shifted = (h: Hop, e: number): Hop => slowly({ late: h.late, part: h.part, most: h.most, bunch: h.bunch, t: h.t + e, hold: h.hold && h.hold + e, wind: h.wind, height: h.hold ? (h.wind ?? 1) * Math.min(h.most ?? Infinity, hicHeight(h.hold + e) * (h.part ?? 1)) : h.height });

/** Band C: under a scaffold no hiccup gets him higher than its deck lets him. */
const roof = (pace: Pace, { road }: Foothold, t: number): number | undefined => (road?.at === 'low' && !road.cars && pace.xAt(t) < road.to ? SCAFFOLD.under : undefined);
/** At the foot of the plank: up it, on his feet or coming down on it, with nothing held; or under it, with his knees bent from before it until after. Where it cannot be told which, there is no way through here. */
function pastScaffold(pace: Pace, near: Meeting[], from: Foothold, margin: number, airHold: boolean, deep = false): Foothold[] {
  const was = chain; chain = from;
  try { return bothRoads(pace, near, from, margin, airHold, deep); } finally { chain = was; }
}
function bothRoads(pace: Pace, near: Meeting[], from: Foothold, margin: number, airHold: boolean, deep: boolean): Foothold[] {
  const { thing, from: T } = near[near.length - 1]!, out: Foothold[] = [], to = thing.x + thing.w, pressed = from.pressed, own = pressed !== undefined ? Infinity : ownOf(pace, from), others = near.slice(0, -1);
  if (pressed === undefined) {
    if (from.land >= T || own > T + margin) out.push({ ...from, road: { at: 'up', t: T, to } });
    else if (!from.vague) {
      const height = Math.min(roof(pace, from, own) ?? Infinity, from.echo ? UNDERPASS.height * pace.part(own) : pace.ownHeight(own)), hop: Hop = { t: own, hold: 0, height }, alone = echoed(pace, from, { land: own + airTime(height), hop, press: own, own: true, hics: [...from.hics.slice(-2), own], before: from, road: from.road }, own);
      if (others.every(m => m.to < own || m.from > alone.land || passes(pace, m, hop, () => false, alone.hics, near))) out.push(...pastScaffold(pace, near, alone, margin, airHold, deep));
    }
  }
  const soonest = Math.max(0, (airHold ? from.lid ?? from.hop.t : from.land) + PROOF.settle);
  for (let t = Math.max(T + margin + STEP, from.land + (pressed === undefined ? PROOF.settle : 0)); t < T + 1.1; t += 0.06) for (const hold of pressed !== undefined ? [t - pressed] : [...holds, 1.02]) {
    if (hold < 0.02 || hold > HIC.limit - margin || Math.abs(hold - HIC.bigFrom) < margin + 2 * STEP || (pressed === undefined && (t - hold < soonest || t - hold > Math.min(own, T) - margin - STEP))) continue;
    const hop = shifted({ t, hold, height: 0, part: pace.part(t), most: SCAFFOLD.under }, 0);
    if ((margin ? [0, -margin, margin] : [0]).every(e => hopPasses(pace, others, from.land, t - hold, shifted(hop, e), [...from.hics, t + e]))) out.push(back(pace, { land: t + airTime(hop.height), hop, press: t - hold, own: false, hics: [...from.hics.slice(-2), t], before: from, road: { at: 'low', t: T, to } }, t));
  }
  if (pressed !== undefined && !deep) for (let t = Math.max(0, from.land); t < T - margin; t += 0.04) { // or he lets go before he is there
    const hold = t - pressed; if (hold < 0.02 || hold > HIC.limit - margin || Math.abs(hold - HIC.bigFrom) < margin + 2 * STEP) continue;
    const hop = shifted({ t, hold, height: 0, part: pace.part(t) }, 0);
    if ((margin ? [0, -margin, margin] : [0]).every(e => hopPasses(pace, others, from.land, pressed, shifted(hop, e), [...from.hics, t + e]))) out.push(...pastScaffold(pace, near, { land: t + airTime(hop.height), hop, press: pressed, own: false, hics: [...from.hics.slice(-2), t], before: from }, margin, airHold, true));
  }
  return out;
}
/**
 * Band H: at the first of the parked cars, at T. Over its bonnet, and he comes down on it: the hop from the bonnet that would look the same is what the rest is reckoned with. On his feet, or too low, and he walks past them. Where it cannot be told which, there is no way through here.
 */
function pastCars(pace: Pace, near: Meeting[], from: Foothold, margin: number, airHold: boolean, deep = false): Foothold[] {
  const { thing, from: T } = near[near.length - 1]!, others = near.slice(0, -1), out: Foothold[] = [], to = thing.x + thing.w, { pressed } = from, own = pressed !== undefined ? Infinity : ownOf(pace, from);
  const low = (f: Foothold): Foothold => ({ ...f, road: { at: 'low', t: T, to, cars: true } });
  /** In the air at T, with this hop, however early or late it was. */
  const over = (f: Foothold, all: Hop[]): Foothold | undefined => {
    if (all.some(h => h.slow !== undefined)) return undefined;
    const downs = all.map(h => ontoCars(h.height, T - h.t, HIC.gravity, ROOFS.sure)), any = all.map(h => ontoCars(h.height, T - h.t, HIC.gravity));
    if (any.every(d => d === undefined)) return low(f);
    if (downs.some(d => d === undefined)) return undefined;
    const height = f.hop.height - ROOFS.bonnet, t = f.hop.t + (airTime(f.hop.height) - airTime(height)) / 2, land = Math.max(...all.map((h, i) => h.t + downs[i]!));
    return { land, hop: { t, hold: 0, height }, press: t, own: true, lid: T, hics: f.hics, before: f, road: { at: 'up', t: T, to, cars: true }, ownAt: f.ownAt };
  };
  const shifts = (h: Hop, e: number): Hop[] => [-e, 0, e].map(d => shifted(h, d));
  if (from.land > T + margin + STEP) { const all = from.lid !== undefined ? [from.hop] : shifts(from.hop, from.own ? OWN : margin), f = over(from, all); if (f) out.push(f); return out; }
  if (from.land > T - margin - STEP) return out;
  if (pressed !== undefined || own > T + margin) out.push(low(from)); // on his feet, with or without a finger down
  else {
    const height = from.echo ? UNDERPASS.height * pace.part(own) : pace.ownHeight(own), hop: Hop = { t: own, hold: 0, height }, alone = echoed(pace, from, { land: own + airTime(height), hop, press: own, own: true, hics: [...from.hics.slice(-2), own], before: from, road: from.road }, own);
    if (!deep && pace.sure(own, OWN) && others.every(m => m.to < own || m.from > alone.land || passes(pace, m, hop, () => false, alone.hics, near))) out.push(...pastCars(pace, near, alone, margin, airHold, true));
  }
  if (deep) return out;
  const soonest = Math.max(0, (airHold ? from.lid ?? from.hop.t : from.land) + PROOF.settle);
  for (let t = Math.max(T - airTime(HIC.high), from.land + (pressed === undefined ? PROOF.settle : 0)); t < T - margin; t += 0.05) for (const hold of pressed !== undefined ? [t - pressed] : holds) {
    if (hold < 0.02 || hold > HIC.limit - margin || Math.abs(hold - HIC.bigFrom) < margin + 2 * STEP || (pressed === undefined && (t - hold < soonest || t - hold > own - margin)) || !pace.sure(t, margin)) continue;
    const hop = shifted({ t, hold, height: 0, part: pace.part(t), most: roof(pace, from, t), wind: pace.wind(t) }, 0), all = margin ? shifts(hop, margin) : [hop];
    if (!all.every(h => downAt(h) > T + 2 * STEP && hopPasses(pace, others, from.land, t - hold, h, [...from.hics, h.t]))) continue;
    const f = over({ land: t + airTime(hop.height), hop, press: t - hold, own: false, hics: [...from.hics.slice(-2), t], before: from, road: from.road }, all); if (f?.road?.at === 'up') out.push(f);
  }
  return out;
}
/** Band C: if the hop that brought him here began in an underpass, his next own hic is its echo. `t`: when that hic came out. */
const back = (pace: Pace, f: Foothold, t: number): Foothold => (pace.echoes(t) ? { ...f, ownAt: Math.max(f.land + STEP, t + UNDERPASS.after), echo: true } : f);
/** The same for one that came by itself. An echo has none. */
const echoed = (pace: Pace, from: Foothold, f: Foothold, t: number): Foothold => (from.echo ? f : firstOfTwo(pace, from, t) ? { ...f, ownAt: f.land + STEP } : back(pace, f, t));
/** Many footholds are nearly the same. Keep a spread of them, the earliest first. */
export function spread(list: Foothold[]): Foothold[] {
  const seen = new Set<string>(), out: Foothold[] = [];
  for (const f of list.sort((a, b) => a.land - b.land)) {
    const id = `${Math.round(f.land / 0.06)}:${f.own ? 'own' : ''}${f.road?.at ?? ''}`;
    if (!seen.has(id)) { seen.add(id); out.push(f); }
  }
  if (out.length <= KEEP) return out;
  return Array.from({ length: KEEP }, (_, i) => out[Math.round(i * (out.length - 1) / (KEEP - 1))]!);
}

export const startFoothold = (land: number, ownAt?: number): Foothold => ({ land, hop: { t: land - 1, hold: 0, height: 0 }, hics: [], own: true, press: land - 1, ownAt });
