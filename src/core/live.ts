// How things behave while Hik comes past: they bend, fall over, catch hiccups, step aside, and get walked into.
import type { FallKind, GameEvent } from '../contract';
import { hitHeight, topOf, type Body } from './body';
import { airTime, clamp, hicPower, hopY, isLoud, lerp, smooth } from './physics';
import { hangs, isPit, landedOn, type Thing } from './things';
import { doorAt, gnomesOver, shutAt, steamAt } from './far-e';
import { letterHits } from './far-i';
import { bucketAt, bucketHits, geeseUnder, leadUnder, lightAt, mowing, sitting, spraying } from './way';
import { BUS, DRONE, GARAGE, STEAM } from './tuning';
import { ballY, boomAt, boomHits, elsewhere, shedHits } from './far-c';
import { bridgeAt, inTheCake, overWater, startled, stepSnail } from './far-g';
import type { Knock } from './pace';
import { wets } from './far-f';
import { longOf } from './band-h';
import { BLOWER, BUCKET, GEESE, SCOOTERS, PHOTO, ALARM, BAGS, BALL, BOOM, CYCLIST, DOG, HOSE, PARROT, PIGEONS, PUDDLE, SKATE, SOFT, SPRINKLER, TRAMPOLINE, UNDERPASS, YAWN, CROSSING, FLOWERS, GATE, LEAD, PRAM, SEESAW, TROLLEY, WATCHMAN, KITE, LEAVES, LETTERBOX, MOWER, SQUEAK, CRYSTAL, WEDDING } from './tuning';
import { ARCADE, NEON, ZEBRA, ALIVE, ASIDE, BIKES, BIN_SITS, BODY, CAT, CONE, DUCKS, FIRST, HAMMOCK, HAT, JOGGER, LAMP, LID, GNOMES, OTHER, PAPERS, NEARLY, NOD, STARTLE, STEP } from './tuning';

export interface Live extends Thing {
  pops?: number[];        // band G, molehills: when each came up (its own clock, t). -1: with him on it
  shy?: number;           // band G, the snail: seconds left in its shell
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
  tries?: number;         // band F, a revolving door: how often it has put him out at the wrong side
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
  heard?: number;         // band B, a gate: seconds since a hic that it could hear
  deaf?: number;          // and since one that was too small for it
  stir?: number;          // a pram: seconds since a middling hic made the baby turn over
  tipped?: boolean;       // a trolley: it put him down itself, and stands on its nose
  at?: number;            // version 1.5: metres from its front edge to where he came down in it (a puddle)
  prints?: number[];      // wet cement: his footprints in it, the old ones and the new
  ball?: { x: number; y: number; t: number; back?: number; from?: [number, number] }; // version 1.5, a football in the air: where, seconds since the kick, seconds since he headed it and where that was
  struck?: boolean;       // band C, a trampoline: it was the shed behind it
  mood?: 'cheer' | 'aw';  // and the child afterwards, for `sat` seconds so far
  did?: boolean;          // band B, the neighbour with a cure: what he thinks of it, once he has seen (`caught`: seconds since)
  above?: boolean;        // band B, a kite string: his feet have been above it since the peg. under: they were not, and he has to duck further on
  under?: boolean;
  take?: number;          // band H, a film set: which take it is, from 1
  hits?: number;          // band H, the ice-cream van: a bit for each of its notes that he was on
  mother?: boolean;       // band C: the lost duckling's mother, who stands where its way home ends. `caught`: seconds since she has it back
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
  if (q.id === 'alarm' && isLoud(height) && ahead > 0 && ahead < ALARM.hears) q.caught = 0; // band C: it is off. What that does to him is his business (step.ts)
  if (q.id === 'snail') startled(q, front); // band G
  if (q.id === 'crystal' && isLoud(height) && ahead > 0 && ahead < CRYSTAL.hears) { q.caught = 0; emit({ type: 'thing', id: q.id, what: 'glass' }); } // what becomes of that: far-g.ts, comesOut
  if (q.id === 'gnomes' && ahead > 0 && ahead < GNOMES.hears) { q.caught = 0; emit({ type: 'thing', id: q.id, what: 'tip' }); } // any hic at all, and the first one goes
  if (q.id === 'bus' && ahead < BUS.hears && ahead > -(q.w + 2 * BODY.half)) { q.caught = 0; emit({ type: 'thing', id: q.id, what: 'bell' }); } // the driver has taken fright (while the doors are at it he hears no more: q.caught)
  if (q.id === 'watchman' && ahead > 0 && ahead < WATCHMAN.hears) { q.caught = 0; emit({ type: 'watchman' }); } // any hic at all wakes him
  if (q.id === 'pram' && ahead < PRAM.hears && ahead > -(q.w + 2 * BODY.half)) { // asleep at last. A loud one wakes it (and that is the end: step.ts); a middling one makes it turn over
    if (isLoud(height)) q.caught = 0; else if (height >= PRAM.stirs && (q.stir === undefined || q.stir > PRAM.turns)) { q.stir = 0; emit({ type: 'pramStir' }); }
  }
  if (q.id === 'gate' && ahead > 0 && ahead < GATE.hears) { // it listens. Only a loud one will do
    q.heard = 0;
    if (isLoud(height)) { q.caught = 0; emit({ type: 'gateOpen' }); } else { q.deaf = 0; emit({ type: 'gateDeaf' }); }
  }
  if (q.id === 'zebra' && ahead + ZEBRA.legs < ZEBRA.hears && -ahead - BODY.half < ZEBRA.legs + ZEBRA.past) q.caught = 0; // band I: any hic behind it, and it kicks (step.ts)
  if (q.id === 'geese' && ahead < GEESE.honks && ahead > -q.w) { q.caught = 0; emit({ type: 'thing', id: q.id, what: 'honk' }); }
  if (q.asleep && ahead < BIN_SITS.hears && ahead > 0) q.caught = 0;
  if (q.id === 'cone' && !q.row && !q.posted && ahead < CONE.hears && ahead > 0) { q.caught = 0; emit({ type: 'coneCaught' }); }
}
/**
 * Band B, the night watchman, once a hic has woken him: he waits until the gentleman has his feet on the pavement, lifts his pole, and from then on it hangs.
 * He never finishes while somebody is at the pole: what is down when he gets there stays down. True in the step in which it is up.
 */
export function liftsPole(q: Live, b: Body): boolean {
  if (q.id !== 'watchman' || q.caught === undefined || q.lo > 0 || q.away) return false;
  if (q.off === undefined) { if (q.caught >= WATCHMAN.wakes && !b.flying) q.off = 0; return false; }
  q.off += STEP; q.act = clamp(q.off / WATCHMAN.lifts) * 0.6;
  if (q.off < WATCHMAN.lifts || b.x + BODY.half >= q.x) return false;
  q.lo = WATCHMAN.under; q.hi = WATCHMAN.over; q.act = 1;
  return true;
}
/** Band B, a flower bed: is this the step in which the pollen has him? Then he is thrown back, there and then. The walk and the copy of him that looks ahead both ask here. */
export function sneezes(q: Live, b: Body): boolean {
  if (q.id !== 'flowers' || q.caught !== undefined || q.away || b.bed || b.nearly || b.x < q.x + FLOWERS.at) return false;
  q.caught = 0; q.harmless = true; b.x -= FLOWERS.back;
  return true;
}
/** Where he will be thrown back, for whoever reckons ahead from where he is now. */
export const knocksAhead = (live: readonly Live[], x: number): Knock[] => live.filter(q => q.id === 'flowers' && q.caught === undefined && !q.away && q.x + FLOWERS.at > x).map(q => ({ x: q.x + FLOWERS.at, back: FLOWERS.back }));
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
  if (q.squash) q.squash = q.squash >= (q.id === 'trampoline' ? TRAMPOLINE.rings : LID.squash) ? 0 : q.squash + STEP;
  if (q.flat) q.flat += STEP;
  if (q.startled && (shy(q) > STARTLE.atLeast || ahead < -(q.w + 2 * BODY.half))) q.startled += STEP; // it looks the other way until he has gone
  if (q.shoved !== undefined) {
    q.shoved += STEP;
    q.x = lerp(q.shovedFrom, q.shovedFrom + FIRST.shove, smooth(q.shoved / FIRST.shoveTime));
  }
  if (q.id === 'lead') { // band B: the dog has seen him, and pulls; and looks up after whoever went over. She is the jogger
    if (q.off !== undefined) q.off += STEP;
    if (q.caught !== undefined) q.caught += STEP; else if (ahead < LEAD.sees && !q.away) { q.caught = 0; emit({ type: 'leadTug' }); }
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
    case 'otherhik': // he walks his way; and when they meet both hop, and he is over and on
      if (ahead <= JOGGER.startsAt) q.running = true;
      if (q.caught !== undefined) q.caught += STEP; else if (!q.away && ahead <= OTHER.apart) { q.caught = 0; q.harmless = true; }
      if (q.running && !waits) q.x -= (q.caught !== undefined && q.caught < OTHER.hops ? OTHER.leaps : JOGGER.speed) * STEP;
      q.act = clamp((OTHER.sees - ahead) / 1.5);
      q.y = q.caught === undefined ? 0 : OTHER.high * 4 * Math.max(0, q.caught / OTHER.hops * (1 - q.caught / OTHER.hops));
      break;
    case 'lead': case 'jogger': case 'marathon': case 'band':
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
    case 'seesaw': if (q.off !== undefined) q.off += STEP; break; // since it went over
    case 'flowers': if (q.caught !== undefined) q.caught += STEP; break; // since his sneeze
    case 'watchman': if (q.caught !== undefined) q.caught += STEP; break; // since he woke. The pole is his business, and Hik's (liftsPole)
    case 'crossing': { // its round begins when he is so near, and from then on it keeps its own time. act: 0 green, 0.25 flashing, 0.5 red, 1 the car is across the pavement
      if (q.caught === undefined) { if (ahead > CROSSING.wakes) break; q.caught = 0; } else q.caught += STEP;
      const { red, warn, solid } = lightAt(q.beat ?? 0, q.caught), act = solid ? 1 : red ? 0.5 : warn !== undefined ? 0.25 : 0;
      if (act === 0.25 && q.act === 0) emit({ type: 'crossing', light: 'warn' }); else if (act >= 0.5 && q.act < 0.5) emit({ type: 'crossing', light: 'red' }); else if (act < 0.5 && q.act >= 0.5) emit({ type: 'crossing', light: 'green' });
      q.act = act;
      break;
    }
    case 'trolley': // once he is out of it: on its nose where it put him down, or rolling on a little way by itself
      if (!q.harmless || q.caught === undefined) break;
      q.caught += STEP;
      if (q.tipped) { q.act = 0; break; }
      q.x += TROLLEY.rolls * Math.max(0, 1 - q.caught / TROLLEY.stops) * STEP; q.act = q.caught < TROLLEY.stops ? 1 : 0;
      break;
    case 'pram': if (q.stir !== undefined) q.stir += STEP; if (q.caught !== undefined) q.caught += STEP; break;
    case 'gate': // once it has heard a loud one it swings open, and from then on it is nothing but a picture
      if (q.heard !== undefined) q.heard += STEP;
      if (q.deaf !== undefined) q.deaf += STEP;
      if (q.caught === undefined) break;
      q.caught += STEP; q.act = clamp(q.caught / GATE.opens);
      if (q.caught >= GATE.opens) q.harmless = true;
      break;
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
    case 'paperboy': // a bundle: thrown when he is so near, and down a moment later
      if (q.caught === undefined) { if (q.away || ahead > PAPERS.throws) break; q.caught = 0; emit({ type: 'thing', id: q.id, what: 'throw' }); break; }
      if (q.caught < PAPERS.flies && q.caught + STEP >= PAPERS.flies) emit({ type: 'thing', id: q.id, what: 'down' });
      q.caught += STEP;
      break;
    case 'steam': { // it rattles and puffs by its own clock from when he is so near. act: 1 while it puffs
      if (q.caught === undefined) { if (ahead > STEAM.wakes) break; q.caught = 0; } else q.caught += STEP;
      const { on, p } = steamAt(q.beat ?? 0, q.caught), was = q.act; q.act = on ? 1 : p > 0 && p < 0.3 ? 0.5 : 0;
      if (q.act !== was && q.act) emit({ type: 'thing', id: q.id, what: on ? 'puff' : 'rattle' });
      break;
    }
    case 'swing': if (q.off !== undefined) q.off += STEP; break; // since it let him go
    case 'gnomes': if (q.caught !== undefined) q.caught += STEP; else q.act = clamp((GNOMES.sways - ahead) / 1.5); break; // the first would like to go
    case 'bus': // bell, shut, and open again
      if (q.caught !== undefined && (q.caught += STEP) >= BUS.warn + BUS.shut + BUS.folds) q.caught = undefined;
      break;
    case 'drone': // it has found him; and later it has gone
      if (q.caught !== undefined) q.caught += STEP; else if (ahead <= DRONE.finds) { q.caught = 0; emit({ type: 'thing', id: q.id, what: 'comes' }); }
      if (q.off !== undefined) q.off += STEP; else if (ahead < -q.w - BODY.half) q.off = 0;
      break;
    case 'garage': { // like the mower it begins when he is so near, and from then on it rolls by its own clock. act: how far up it is
      if (q.caught !== undefined) q.caught += STEP; else if (ahead <= GARAGE.wakes) { q.caught = 0; emit({ type: 'thing', id: q.id, what: 'rolls' }); }
      q.lo = doorAt(q.beat ?? 0, q.caught ?? 0).gap; q.act = q.lo / GARAGE.top;
      break;
    }
    case 'letterbox': if (q.caught !== undefined) q.caught += STEP; else q.act = q.called ? 0 : clamp((LETTERBOX.sees - ahead) / (LETTERBOX.sees / 2)); break; // it has seen his hat. What it does with it: post.ts
    case 'leaves': if (q.caught !== undefined) q.caught = Math.min(LEAVES.settles, q.caught + STEP); break; // they come down again, somewhere else
    case 'kite': q.act = Math.max(q.act, clamp((4 - ahead) / 2)); break; // the wind takes it as he comes, and the string is one straight line when he is there
    case 'bucket': { // like the sprinkler, it begins when he is so near and keeps its own time from then on. At each end of its swing a little goes over the side
      if (q.caught === undefined) { if (ahead > BUCKET.wakes) break; q.caught = 0; } else q.caught += STEP;
      const { angle } = bucketAt(q.beat ?? 0, q.caught), was = q.act; q.act = angle / BUCKET.swing;
      if (Math.abs(was) < 0.95 && Math.abs(q.act) >= 0.95 && ahead < 5 && !over) emit({ type: 'thing', id: q.id, what: 'slosh' });
      break;
    }
    case 'scooters':
      if (ahead <= SCOOTERS.startsAt) q.running = true;
      if (q.running && !waits) q.x -= SCOOTERS.speed * STEP;
      if (q.caught !== undefined) q.caught += STEP; else if (!q.kid && ahead <= SCOOTERS.rings) { q.caught = 0; emit({ type: 'thing', id: q.id, what: 'bell' }); }
      if (q.off !== undefined) q.off += STEP; else if (over && !q.away) q.off = 0; // somebody is going over: up it looks
      break;
    case 'blower': // the machine shakes, and then it blows (far-d.ts)
      if (q.caught !== undefined) q.caught += STEP; else if (!q.away && ahead <= BLOWER.revs) { q.caught = 0; emit({ type: 'thing', id: q.id, what: 'rev' }); }
      if (q.off !== undefined) q.off += STEP;
      break;
    case 'geese': // they walk his way, and she keeps an eye on him; behind her somebody hiccups, and she turns on him
      if (ahead <= GEESE.startsAt) q.running = true;
      if (q.running && !waits) q.x -= GEESE.speed * STEP;
      if (q.caught !== undefined) { q.caught += STEP; q.act = Math.min(1, q.caught / GEESE.turns); }
      break;
    case 'neon': if (q.caught !== undefined) q.caught += STEP; else if (ahead <= NEON.wakes) q.caught = 0; break; // band I: its round begins, and from then on it keeps its own time (lettersAt)
    case 'zebra': q.act = clamp((ZEBRA.hears + ZEBRA.wary * 4.7 - ahead - ZEBRA.legs) / (ZEBRA.wary * 4.7)); break; // band I: it has heard him coming
    case 'duckling': if (q.caught !== undefined) q.caught += STEP; break; // since its mother has it back
    case 'photo': // three, two, one, and what comes then is far-d.ts
      if (q.caught !== undefined) q.caught += STEP; else if (!q.away && ahead <= PHOTO.from) { q.caught = 0; emit({ type: 'thing', id: q.id, what: 'three' }); }
      break;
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
    case 'beachball': { // band C: it comes, high and low. Heard where it lands
      if (ahead <= BALL.startsAt) q.running = true;
      if (q.running && !waits) q.x -= BALL.speed * STEP;
      const y = ballY(q.x - front, !!q.tall), up = y > q.y ? 1 : 0;
      if (q.running && up > q.act) { q.caught = 0; emit({ type: 'thing', id: q.id, what: 'land' }); } else if (q.caught !== undefined) q.caught += STEP;
      q.act = up; q.y = y;
      break;
    }
    case 'boom': { // band C: it goes its round from when he is so near
      const { up, warn } = boomAt(q.beat ?? BOOM.beats.down, (BOOM.wakes - ahead) / BOOM.pace);
      if (warn && !q.off) emit({ type: 'thing', id: q.id, what: 'bell' });
      q.act = up; q.off = warn || undefined;
      break;
    }
    case 'alarm': if (q.caught !== undefined) { q.caught += STEP; q.act = clamp((ALARM.lasts - q.caught) / 0.3); } break; // band C: for as long as it goes on, and then it is sorry
    case 'drawbridge': { const { warn } = bridgeAt(q.beat ?? 0, -ahead - BODY.half); if (warn && !q.act) emit({ type: 'thing', id: q.id, what: 'bell' }); q.act = warn; break; } // band G
    case 'crystal': if (q.caught !== undefined) q.caught += STEP; break; // band G: since the glass
    case 'wedding': q.act = clamp((WEDDING.rice - ahead) / 1.5) * clamp(1 + (ahead + 2.5) / 1.5); if (q.squash) q.squash = 0; break; // band G: rice, while he is on his way in
    case 'snail': stepSnail(q, front, emit); break; // band G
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
export const catches = (q: Live, lid?: Live, plain = false): boolean => q.id !== 'cone' || !lid || (lid.id !== 'cone' && (!plain || landedOn(lid))); // and none that a lid threw out of him: it would send one up just where he comes down. (In a row, and on a seesaw or a sofa, the street has reckoned with it.)

/** 1 when he shouts at it, down to 0 when it has got over it. Not solid until then. */
export const shy = (q: Live): number => (q.startled ? Math.max(0, 1 - q.startled / STARTLE.time) : 0);

/** The thing whose lid he comes down on in this step, if there is one. There is room for two in the hammock. People, ducks and mistakes have none. BIN is a bin, also from above. */
export function lidUnder(live: readonly Live[], b: Body): Live | undefined {
  if (!b.flying || b.nearly || b.lying || b.vy > 0) return undefined;
  const above = (q: Live): boolean => (q.id === 'seesaw' ? b.y >= q.hi - LID.row && b.x - BODY.half < q.x + SEESAW.near : q.id === 'hammock' ? !q.word && b.y >= HAMMOCK.from && topOf(b) >= HAMMOCK.least : (LID.ids.includes(q.id) || q.id === 'trampoline') && b.y >= q.hi + q.y - (q.row ? LID.row : LID.grace));
  return live.find(q => above(q) && (q.id !== 'trampoline' || b.x - BODY.half < q.x + q.w) && (q.shoved === undefined || q.shoved >= FIRST.shoveTime) && touch(q, b) === 'body');
}

/** Band H, a big drum: does he come down on it now? */
export const drums = (q: Live, b: Body): boolean => q.id === 'drum' && !q.harmless && !q.away && b.flying && !b.nearly && !b.lying && !b.bed && b.vy <= 0 && b.y <= q.hi && b.y >= q.hi - LID.row && b.x + BODY.half > q.x && b.x < q.x + q.w;
/** Is Hik in it? Only the hat does not count. */
export function touch(q: Live, b: Body): Touch {
  if (elsewhere(q, b)) return undefined;
  if (q.harmless || q.away || q.id === 'plank' || shy(q) > 0 || q.id === 'pigeons' || q.id === 'dog' || q.id === 'pram' || q.id === 'flowers' || SOFT.includes(q.id) || q.id === 'squeak' || q.id === 'letterbox' || q.id === 'cure') return undefined;
  if (q.id === 'mower' && q.act <= 0) return undefined; // it is on the grass
  if (q.id === 'kite' && b.x + BODY.half <= q.x + KITE.duck[0]) return undefined; // by the peg it is too low to walk into: it is stepped over there, or not (kite.ts)
  if (isPit(q)) return b.y <= 0 && !b.flying && b.x > q.x && b.x < q.x + q.w ? 'body' : undefined;
  if (q.id === 'gnomes') return b.y < gnomesOver(q.caught, b.x - BODY.half - q.x, b.x + BODY.half - q.x) ? 'body' : undefined;
  if (q.id === 'bus') { // a door that is shut, or its roof
    const d = b.x - q.x, [back, front] = BUS.doors;
    return (q.caught !== undefined && shutAt(q.caught) && (Math.abs(d - back) < BUS.half || Math.abs(d - front) < BUS.half)) || (d > back - BUS.half && d < front + BUS.half && b.y + BODY.stand > q.lo) ? 'body' : undefined;
  }
  if (q.id === 'neon') { const y = q.caught === undefined ? undefined : letterHits(q.beat ?? 0, q.caught, b.x - q.x, b.y, hitHeight(b)); if (y !== undefined) q.struck = y > 0.2; return y === undefined ? undefined : 'body'; }
  if (q.id === 'fountain') return wets(q, b) ? 'body' : undefined; // one of its jets, while it is there
  if (q.id === 'hose' && q.act < 1) return undefined; // flat
  if (q.id === 'cyclist') return q.caught !== undefined && b.flying && b.y > CYCLIST.low && b.x + BODY.half > q.x && b.x - BODY.half < q.x + q.w ? 'body' : undefined; // beside him, unless he is in the air
  if (q.id === 'cat') return b.y < q.hi && b.x > q.x && b.x < q.x + q.w ? 'body' : undefined; // he has to step on it
  if (q.id === 'lead') return b.y < leadUnder(b.x - BODY.half - q.x, b.x + BODY.half - q.x) ? 'body' : undefined;
  if (q.id === 'bucket') return q.caught !== undefined && bucketHits(bucketAt(q.beat ?? 0, q.caught), b.x - q.x, b.y, hitHeight(b)) ? 'body' : undefined;
  if (q.id === 'geese') return b.y < geeseUnder(b.x - BODY.half - q.x, b.x + BODY.half - q.x, q.act) ? 'body' : undefined;
  if (q.id === 'crossing') return q.act >= 1 && b.y < q.hi && b.x + BODY.half > q.x + CROSSING.at && b.x - BODY.half < q.x + CROSSING.at + CROSSING.wide ? 'body' : undefined; // only the bonnet, and only while it is there
  if (q.id === 'sprinkler') return q.act > 0 && b.y <= 0 && !b.flying && b.x > q.x && b.x < q.x + q.w ? 'body' : undefined; // wet under his feet
  if (q.id === 'trampoline' && shedHits(q, b)) return 'body';
  if (q.id === 'crystal' && !q.stands) return undefined; // band G: he is in his shop
  if (q.id === 'drawbridge') return b.y <= 0 && !b.flying && overWater(q.beat ?? 0, b.x - q.x) ? 'body' : undefined;
  if (q.id === 'wedding') return inTheCake(q, b) ? 'body' : undefined; // band G: the rest of it he runs along
  if (b.x + BODY.half <= q.x || b.x - BODY.half >= q.x + q.w) return undefined;
  if (q.id === 'boom') return boomHits(q, b) ? 'body' : undefined;
  if (q.id === 'bikes') {
    for (let i = 0; i < BIKES.n; i++) {
      const x = q.x + i * q.w / BIKES.n;
      if (b.y < q.hi && bikeFlat(q, i) < 1 && b.x + BODY.half > x && b.x - BODY.half < x + q.w / BIKES.n) return 'body';
    }
    return undefined;
  }
  const lo = q.lo + q.y, hi = q.hi + q.y, head = b.y + (q.id === 'lamp' && b.holding && !b.wheels ? BODY.held : hitHeight(b)); // it can see that he is on his way down
  if (b.y < hi && head > lo) return 'body';
  const tip = head + lerp(HAT.tall, HAT.tipped, b.duck);
  return lo > 0 && b.y < hi && tip > lo && b.x + HAT.half > q.x && b.x - HAT.half < q.x + q.w ? 'hat' : undefined;
}

/** Where he lies when there are two of them. */
export const middleOf = (q: Live): number => q.x + q.w * HAMMOCK.middle;

/** How far he passes over something that stands; Infinity where that means nothing. */
export function clearance(q: Live, b: Body): number {
  if (elsewhere(q, b) || hangs(q) || isPit(q) || q.id === 'neon' || q.id === 'gnomes' || q.id === 'plank' || q.id === 'fountain' || q.id === 'bikes' || q.id === 'sprinkler' || q.id === 'skateboard' || q.id === 'pigeons' || q.id === 'dog' || q.id === 'cyclist' || (q.id === 'hose' && q.act < 1) || SOFT.includes(q.id) || q.id === 'lead' || q.id === 'geese' || q.id === 'gate' || q.id === 'pram' || q.id === 'crossing' || q.id === 'seesaw' || q.id === 'flowers' || q.id === 'squeak' || q.id === 'letterbox' || q.id === 'leaves' || (q.id === 'mower' && q.act <= 0) || q.harmless || q.away) return Infinity;
  if (q.id === 'drawbridge' || (q.id === 'crystal' && !q.stands)) return Infinity;
  if (q.id === 'wedding') return b.x + BODY.half <= q.x + WEDDING.cake.at || b.x - BODY.half >= q.x + q.w ? Infinity : Math.abs(b.y - WEDDING.cake.hi); // band G
  return b.x + BODY.half <= q.x || b.x - BODY.half >= q.x + q.w ? Infinity : Math.abs(b.y - q.hi - q.y);
}

export function fallKind(q: Live): FallKind {
  if (isPit(q) || q.id === 'plank' || q.id === 'drawbridge') return 'out';
  if (q.id === 'hammock') return 'woken';
  if (q.id === 'pram' || q.id === 'zebra') return 'bonk'; // the baby is awake, and what it has to say knocks him over
  return hangs(q) || q.y > 0.05 || q.struck ? 'bonk' : 'trip';
}
export const gone = (q: Live, left: number): boolean => q.id === 'eraser' && q.caught !== undefined ? !!q.off : q.id === 'sweeper' && q.lay !== undefined ? q.off !== undefined && (q.x > left + 9 || q.x < left - 6) : q.id === 'snail' && q.off !== undefined ? q.x > left + 9 : q.id === 'cyclist' && q.caught !== undefined ? q.x > left + ALIVE.ahead + 4 : q.x + (longOf(q.id) ? longOf(q.id) + 1 : q.id === 'kite' ? KITE.w + 0.5 : q.id === 'drone' ? q.w + 4 : q.w) + Math.max(0, q.ghost ?? 0) + (q.at === undefined ? 0 : PUDDLE.slide) + (q.id === 'trampoline' ? TRAMPOLINE.ends : q.id === 'moles' ? 6 : q.id === 'underpass' ? UNDERPASS.long : q.id === 'arcade' ? ARCADE.long : q.id === 'bags' && q.harmless ? BAGS.far : q.id === 'gum' && q.harmless ? 13 /* as far as its string can go */ : 0) < left - ALIVE.behind; // with its false copy, or with the wet line that he drew out of it
