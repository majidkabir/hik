// How things behave while Hik comes past: they bend, fall over, catch hiccups, step aside, and get walked into.
import type { FallKind, GameEvent } from '../contract';
import { hitHeight, topOf, type Body } from './body';
import { airTime, clamp, hicPower, hopY, isLoud, lerp, smooth } from './physics';
import { hangs, isPit, type Thing } from './things';
import { mowing, sitting, spraying } from './way';
import { CYCLIST, DOG, HOSE, PARROT, PIGEONS, PUDDLE, SKATE, SOFT, SPRINKLER, YAWN } from './tuning';
import { KITE, LEAVES, LETTERBOX, MOWER, SQUEAK } from './tuning';
import { ALIVE, ASIDE, BIKES, BIN_SITS, BODY, CAT, CONE, DUCKS, FIRST, HAMMOCK, HAT, JOGGER, LAMP, LID, NEARLY, NOD, STARTLE, STEP } from './tuning';

export interface Live extends Thing {
  t: number;              // seconds alive
  y: number;              // a cone in the air
  wasX: number; wasY: number; // one step ago
  act: number;
  caught?: number;        // seconds since a hic made it do something: bikes, cone
  running: boolean;       // the jogger
  away: boolean; aside: number; // stepping out of his way
  harmless: boolean; plank: boolean;
  squash: number;         // seconds since he came down on it, 0 = he did not
  startled: number;       // seconds since he shouted at it, 0 = he did not
  gone: boolean;          // a cone that is on his head now
  shoved?: number;        // first run: seconds since it said sorry
  shovedFrom: number;
  passed: boolean;
  called?: boolean;       // she has said good morning from round the corner
  nearest: number;        // smallest distance between the two while they were at the same place
  lies: number;           // height of a bin before it sits up
  ear?: boolean;          // a lamp post: he hiccuped right in it
  nothing?: number;       // a hole: for how long he has walked on it without looking down
  off?: number;           // version 1.4, a cat: seconds since a loud hic sent it off
  lay?: number;           // and where it lay
  sat?: number;           // and since it sat down again
  flat?: number;          // what the cat knocked over: seconds since
  at?: number;            // version 1.5: metres from its front edge to where he came down in it (a puddle)
  prints?: number[];      // wet cement: his footprints in it, the old ones and the new
  ball?: { x: number; y: number; t: number; back?: number; from?: [number, number] }; // version 1.5, a football in the air: where, seconds since the kick, seconds since he headed it and where that was
  mood?: 'cheer' | 'aw';  // and the child afterwards, for `sat` seconds so far
  did?: boolean;          // band B, the neighbour with a cure: what he thinks of it, once he has seen (`caught`: seconds since)
  above?: boolean;        // band B, a kite string: his feet have been above it since the peg. under: they were not, and he has to duck further on
  under?: boolean;
}
/** Section 18: the street puts up with less, the further from home he is. */
export function patience(x: number): number {
  const { patience: p } = NEARLY, i = p.findIndex(([at]) => x < at), [a, much] = p.at(i - 1)!, [b, less] = p.at(i)!; // before the first and after the last it stays as it is
  return i <= 0 ? p.at(i)![1] : lerp(much, less, (x - a) / (b - a));
}
export type Emit = (e: GameEvent) => void;
export type Touch = 'body' | 'hat' | undefined;

export const wake = (t: Thing): Live => ({ ...t, t: 0, y: 0, wasX: t.x, wasY: 0, act: 0, running: false, away: false, aside: 0, harmless: false, plank: false, squash: 0, startled: 0, gone: false, shovedFrom: t.x, passed: false, nearest: 9, lies: t.hi });

/** A hic is heard along the street: bicycles fall over, cones catch it, sleeping bins sit up. A lamp post is startled if it was loud. */
export function hear(q: Live, front: number, emit: Emit, height: number): void {
  if (q.caught !== undefined || q.away || q.harmless) return;
  const ahead = q.x - front;
  if (q.id === 'lamp' && !q.word && !q.startled && isLoud(height) && ahead > 0 && ahead < STARTLE.hears) { q.startled = STEP; emit({ type: 'startle' }); }
  if (q.id === 'lamp' && !q.word && !q.startled && ahead + q.w + 2 * BODY.half > 0 && ahead + q.w + 2 * BODY.half < STARTLE.under * patience(front)) { q.startled = STEP; q.ear = true; } // when he was nearly past
  if (q.id === 'bikes' && ahead < BIKES.hears && ahead > -q.w) q.caught = 0;
  if (q.id === 'pigeons' && ahead < PIGEONS.hears && ahead > -q.w) { q.off = 0; q.harmless = true; emit({ type: 'pigeons', hat: false }); } // any hic at all
  if (q.id === 'cat' && isLoud(height) && ahead > 0 && ahead < CAT.hears) scare(q, emit); // it was never his cat
  if (q.asleep && ahead < BIN_SITS.hears && ahead > 0) q.caught = 0;
  if (q.id === 'cone' && !q.row && !q.posted && ahead < CONE.hears && ahead > 0) { q.caught = 0; emit({ type: 'coneCaught' }); }
}
/** The cat is off: a loud hic, or somebody coming down on it. Nothing of it is in his way from now on. */
export function scare(q: Live, emit: Emit): void { q.off = 0; q.lay = q.x; q.harmless = true; emit({ type: 'catOff' }); }
export const bikeFlat = (q: Live, i: number): number => clamp(((q.caught ?? 0) - i * BIKES.apart) / BIKES.fall);

/** Everything around him goes on by one step. A cone's own hic is heard by the next ones. */
export function stepThings(live: readonly Live[], front: number, emit: Emit, waits = false): void {
  for (const q of live) stepThing(q, front, emit, waits);
  for (const q of live) if (q.id === 'cat') chase(q, live, emit);
  for (const q of live) {
    if (q.id !== 'cone' || q.harmless || q.caught === undefined || q.caught < CONE.puff || q.caught - STEP >= CONE.puff) continue;
    emit({ type: 'hic', how: 'cone', power: hicPower(CONE.high) });
    if (q.cats) continue; // it has its eye on the cat
    for (const next of live) if (next.id === 'cone' && !next.row && !next.posted && !next.rung && !next.harmless && !next.away && next.caught === undefined && next.x > q.x && next.x - q.x < CONE.hears) { next.caught = 0; next.rung = true; emit({ type: 'coneCaught' }); }
  }
}
/** The cat runs on until it is at what stood behind it, and that goes over. If nothing is there any more, it sits down where it is. */
function chase(q: Live, live: readonly Live[], emit: Emit): void {
  if (q.off === undefined || q.sat !== undefined) return;
  const lay = q.lay ?? q.x, prey = live.find(p => p.cats && !p.flat && p.x > lay && p.x - lay < CAT.runs);
  if (prey && q.x + q.w >= prey.x) {
    q.sat = 0; q.x = prey.id === 'cone' ? prey.x : prey.x + (prey.w - q.w) / 2;
    if (prey.away || prey.gone) return;
    q.y = prey.id === 'cone' ? 0 : CAT.seat;
    prey.harmless = true; prey.flat = STEP; emit({ type: 'catKnock', id: prey.id });
  } else if (q.x - lay >= CAT.runs) q.sat = 0;
}
/** `waits`: he is being danced with, or lies across something. Whoever else is out running waits her turn, on the spot. */
export function stepThing(q: Live, front: number, emit: Emit, waits = false): void {
  q.t += STEP; q.wasX = q.x; q.wasY = q.y;
  const ahead = q.x - front, over = ahead < 0 && ahead > -(q.w + 2 * BODY.half);
  if (q.away) q.aside = Math.min(1, q.aside + STEP / ASIDE.time);
  if (q.squash) q.squash = q.squash >= LID.squash ? 0 : q.squash + STEP;
  if (q.flat) q.flat += STEP;
  if (q.startled && (shy(q) > STARTLE.atLeast || ahead < -(q.w + 2 * BODY.half))) q.startled += STEP; // it looks the other way until he has gone
  if (q.shoved !== undefined) {
    q.shoved += STEP;
    q.x = lerp(q.shovedFrom, q.shovedFrom + FIRST.shove, smooth(q.shoved / FIRST.shoveTime));
  }
  switch (q.id) {
    case 'lamp': {
      const bend = clamp((LAMP.bendFrom - ahead) / (LAMP.bendFrom - LAMP.bentAt));
      if (bend > 0 && q.act === 0) emit({ type: 'lampBend' });
      q.act = Math.max(q.act, bend);
      break;
    }
    case 'bin':
      if (q.asleep) {
        if (q.caught === undefined) break;
        q.caught += STEP;
        q.act = clamp(q.caught / BIN_SITS.time); q.hi = sitting(q.lies, q.caught);
        break;
      }
      q.act = over ? 1 : Math.max(0, q.act - STEP / NOD); break;
    case 'ducks': {
      const look = clamp((DUCKS.lookFrom - ahead) / (DUCKS.lookFrom - DUCKS.lookAt));
      if (look > 0 && q.act === 0) emit({ type: 'ducks' });
      q.act = Math.max(q.act, look);
      break;
    }
    case 'jogger':
      if (ahead <= JOGGER.startsAt) q.running = true;
      if (q.running && !waits) q.x -= JOGGER.speed * STEP;
      if (ahead <= JOGGER.hiAt) q.act = Math.min(1, q.act + STEP / JOGGER.hiTime);
      break;
    case 'bikes':
      if (q.caught === undefined) break;
      for (let i = 0; i < BIKES.n; i++) if (q.caught <= i * BIKES.apart && q.caught + STEP > i * BIKES.apart) emit({ type: 'bikeFall', i });
      q.caught += STEP;
      break;
    case 'cone': stepCone(q); break;
    case 'sprinkler': { // it begins when he is so near, and from then on it keeps its own time
      if (q.caught === undefined) { if (ahead > SPRINKLER.wakes) break; q.caught = 0; } else q.caught += STEP;
      const on = spraying(q.beat ?? 0, q.caught);
      if (on !== q.act > 0) emit({ type: 'sprinkler', on });
      q.act = on ? 1 : 0;
      break;
    }
    case 'pigeons': if (q.off !== undefined) q.off += STEP; break;
    case 'dog': // it barks once, when he is so near. What that does to him is his business (step.ts, and marks.ts for the x)
      if (q.caught !== undefined) q.caught += STEP; else if (!q.away && ahead <= DOG.barks) { q.caught = 0; q.harmless = true; }
      q.act = q.caught === undefined ? 0 : Math.max(0, 1 - q.caught / DOG.shows);
      break;
    case 'skateboard': // once he is off it, it rolls on a little way by itself
      if (q.harmless && q.caught !== undefined) { q.caught += STEP; q.x += SKATE.rolls * Math.max(0, 1 - q.caught / SKATE.stops) * STEP; q.act = q.caught < SKATE.stops ? 1 : 0; }
      break;
    case 'mower': { // like the sprinkler, it begins when he is so near and keeps its own time from then on
      if (q.caught === undefined) { if (ahead > MOWER.wakes) break; q.caught = 0; } else q.caught += STEP;
      const out = mowing(q.beat ?? 0, q.caught);
      if (out !== q.act > 0) emit({ type: 'mower', out });
      q.act = out ? 1 : 0;
      break;
    }
    case 'letterbox': if (q.caught !== undefined) q.caught += STEP; else q.act = q.called ? 0 : clamp((LETTERBOX.sees - ahead) / (LETTERBOX.sees / 2)); break; // it has seen his hat. What it does with it: post.ts
    case 'leaves': if (q.caught !== undefined) q.caught = Math.min(LEAVES.settles, q.caught + STEP); break; // they come down again, somewhere else
    case 'kite': q.act = Math.max(q.act, clamp((4 - ahead) / 2)); break; // the wind takes it as he comes, and the string is one straight line when he is there
    case 'squeak': if (q.caught !== undefined) q.caught = Math.min(SQUEAK.opens, q.caught + STEP); break; // the parcel opens
    case 'cat':
      if (q.off === undefined) { q.act = over ? 1 : Math.max(0, q.act - STEP / NOD); break; } // one eye, while he goes over
      q.off += STEP;
      if (q.sat !== undefined) q.sat += STEP; else if (q.off > CAT.wakes) q.x += CAT.speed * STEP;
      break;
    case 'newspaper': if (q.off !== undefined) q.off += STEP; break; // it went over him, and flies on
    case 'parrot': if (q.caught !== undefined) { q.caught += STEP; q.act = Math.min(1, q.caught / PARROT.says); } break; // it has said it (step.ts), and is pleased
    case 'hose': { // it twitches when he is so near, is pulled tight, and lies down again
      if (q.caught === undefined) { if (q.away || ahead > HOSE.from) break; q.caught = 0; emit({ type: 'thing', id: q.id, what: 'twitch' }); } else q.caught += STEP;
      const t = q.caught - HOSE.tell, was = q.act >= 1;
      q.act = t < 0 ? 0 : t < HOSE.tight ? 1 : Math.max(0, 0.99 - (t - HOSE.tight) / HOSE.slack);
      if (q.act >= 1 !== was) emit({ type: 'thing', id: q.id, what: was ? 'slack' : 'tight' });
      break;
    }
    case 'yawn': // he breathes in when Hik is so near, and from then on he yawns, whoever is looking
      if (q.caught === undefined) { if (q.away || ahead > YAWN.from) break; q.caught = 0; emit({ type: 'thing', id: q.id, what: 'breath' }); } else q.caught += STEP;
      q.act = Math.min(1, q.caught / YAWN.whole);
      break;
    case 'cyclist': // she rings when he is at her mark, and from then on she is so far behind him, and gaining: it is the same for whoever walks at his pace
      if (q.caught === undefined) { if (q.away || ahead > 0) break; q.caught = 0; emit({ type: 'thing', id: q.id, what: 'bell' }); } else q.caught += STEP;
      q.x = front - 2 * BODY.half - q.w + CYCLIST.faster * (q.caught - CYCLIST.before);
      q.act = Math.max(0, 1 - q.caught / CYCLIST.rings);
      if (q.sat !== undefined) q.sat += STEP; else if (q.x > front && !q.flat) { q.sat = 0; emit({ type: 'thing', id: q.id, what: 'passed' }); }
      break;
    case 'puddle': if (q.caught !== undefined) { q.caught += STEP; q.act = Math.min(1, q.caught / PUDDLE.time); } break;
    default: break;
  }
}
function stepCone(q: Live): void {
  if (q.caught === undefined) { q.act = Math.max(0, q.act - STEP / CONE.calms); return; }
  q.caught += STEP;
  q.act = clamp(q.caught / CONE.puff);
  q.y = hopY(CONE.high, q.caught - CONE.puff);
  if (q.caught >= CONE.puff + airTime(CONE.high)) { q.caught = undefined; q.y = 0; }
}

/** A hiccup on top of a cone is not catching: the others are holding their breath for the one under him. */
export const catches = (q: Live, lid?: Live, plain = false): boolean => q.id !== 'cone' || !lid || (lid.id !== 'cone' && (!plain || !!lid.row)); // and none that a lid threw out of him: it would send one up just where he comes down. (In a row the street has reckoned with it.)

/** 1 when he shouts at it, down to 0 when it has got over it. Not solid until then. */
export const shy = (q: Live): number => (q.startled ? Math.max(0, 1 - q.startled / STARTLE.time) : 0);

/** The thing whose lid he comes down on in this step, if there is one. There is room for two in the hammock. People, ducks and mistakes have none. BIN is a bin, also from above. */
export function lidUnder(live: readonly Live[], b: Body): Live | undefined {
  if (!b.flying || b.nearly || b.lying || b.vy > 0) return undefined;
  const above = (q: Live): boolean => (q.id === 'hammock' ? !q.word && b.y >= HAMMOCK.from && topOf(b) >= HAMMOCK.least : LID.ids.includes(q.id) && b.y >= q.hi + q.y - (q.row ? LID.row : LID.grace));
  return live.find(q => above(q) && (q.shoved === undefined || q.shoved >= FIRST.shoveTime) && touch(q, b) === 'body');
}

/** Is Hik in it? Only the hat does not count. */
export function touch(q: Live, b: Body): Touch {
  if (q.harmless || q.away || shy(q) > 0 || q.id === 'pigeons' || q.id === 'dog' || SOFT.includes(q.id) || q.id === 'squeak' || q.id === 'letterbox' || q.id === 'cure') return undefined;
  if (q.id === 'mower' && q.act <= 0) return undefined; // it is on the grass
  if (q.id === 'kite' && b.x + BODY.half <= q.x + KITE.duck[0]) return undefined; // by the peg it is too low to walk into: it is stepped over there, or not (kite.ts)
  if (isPit(q)) return b.y <= 0 && !b.flying && b.x > q.x && b.x < q.x + q.w ? 'body' : undefined;
  if (q.id === 'hose' && q.act < 1) return undefined; // flat
  if (q.id === 'cyclist') return q.caught !== undefined && b.flying && b.y > CYCLIST.low && b.x + BODY.half > q.x && b.x - BODY.half < q.x + q.w ? 'body' : undefined; // beside him, unless he is in the air
  if (q.id === 'cat') return b.y < q.hi && b.x > q.x && b.x < q.x + q.w ? 'body' : undefined; // he has to step on it
  if (q.id === 'sprinkler') return q.act > 0 && b.y <= 0 && !b.flying && b.x > q.x && b.x < q.x + q.w ? 'body' : undefined; // wet under his feet
  if (b.x + BODY.half <= q.x || b.x - BODY.half >= q.x + q.w) return undefined;
  if (q.id === 'bikes') {
    for (let i = 0; i < BIKES.n; i++) {
      const x = q.x + i * q.w / BIKES.n;
      if (b.y < q.hi && bikeFlat(q, i) < 1 && b.x + BODY.half > x && b.x - BODY.half < x + q.w / BIKES.n) return 'body';
    }
    return undefined;
  }
  const lo = q.lo + q.y, hi = q.hi + q.y, head = b.y + (q.id === 'lamp' && b.holding ? BODY.held : hitHeight(b)); // it can see that he is on his way down
  if (b.y < hi && head > lo) return 'body';
  const tip = head + lerp(HAT.tall, HAT.tipped, b.duck);
  return lo > 0 && b.y < hi && tip > lo && b.x + HAT.half > q.x && b.x - HAT.half < q.x + q.w ? 'hat' : undefined;
}

/** Where he lies when there are two of them. */
export const middleOf = (q: Live): number => q.x + q.w * HAMMOCK.middle;

/** How far he passes over something that stands; Infinity where that means nothing. */
export function clearance(q: Live, b: Body): number {
  if (hangs(q) || isPit(q) || q.id === 'bikes' || q.id === 'sprinkler' || q.id === 'skateboard' || q.id === 'pigeons' || q.id === 'dog' || q.id === 'cyclist' || (q.id === 'hose' && q.act < 1) || SOFT.includes(q.id) || q.id === 'squeak' || q.id === 'letterbox' || q.id === 'leaves' || (q.id === 'mower' && q.act <= 0) || q.harmless || q.away) return Infinity;
  return b.x + BODY.half <= q.x || b.x - BODY.half >= q.x + q.w ? Infinity : Math.abs(b.y - q.hi - q.y);
}

export function fallKind(q: Live): FallKind {
  if (isPit(q)) return 'out';
  if (q.id === 'hammock') return 'woken';
  return hangs(q) || q.y > 0.05 ? 'bonk' : 'trip';
}
export const gone = (q: Live, left: number): boolean => q.id === 'cyclist' && q.caught !== undefined ? q.x > left + ALIVE.ahead + 4 : q.x + (q.id === 'kite' ? KITE.w + 0.5 : q.w) + Math.max(0, q.ghost ?? 0) + (q.at === undefined ? 0 : PUDDLE.slide) < left - ALIVE.behind; // with its false copy, or with the wet line that he drew out of it
