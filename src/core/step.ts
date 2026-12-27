// One step of the walk: he moves, the street answers, and then we see who met whom.
import { bark, drink, forget, goToBed, letOut, press, shake, stepBody, throwOn, topOf, untilOwn, type Hic } from './body';
import { camera, sinceDoor } from './camera';
import { walkOver } from './chalk';
import { inItsEar, nearly, noticedNothing, noticeOf, overNothing, stepNearly } from './nearly';
import { fall, saveWithSandwich, stepFallen } from './ending';
import { apologise, comeBack, forgiving, goRound, gotPast, teach } from './first';
import { catches, clearance, fallKind, gone, hear, lidUnder, liftsPole, middleOf, scare, sneezes, stepThing, stepThings, touch, wake, type Live } from './live';
import { rubOut, stepRare } from './rare';
import { boards, carry, getOff, getOn, getsIn, inTrolley, onSofa, rests, rollsOver, sitDown, sitsOn, under } from './skate';
import { hangs } from './things';
import { stepPigeons } from './pigeons';
import { answer, stepSights } from './sights';
import { airTime, clamp, hicPower, isBig } from './physics';
import { getToKnow, say, write, type Run, type Session } from './run';
import { ALIVE, ASIDE, BODY, BOO, CAMERA, EVENING, FIRST, FRESH, GAP, HAMMOCK, HAT, HATS, HIC, HOUSE, JOGGER, LID, NEAR, PACE, PREPARE_EVERY, SKATE, SNACK_TIME, STEP, TEXT } from './tuning';
import { arrive, dropSandwich, gateOf, land, missDoor, passing, stepVisit, visitSpeed } from './visit';

/** A hic comes out, on the street or at the door, and everything near hears it. */
export function comeOut(run: Run, s: Session, hic: Hic): void {
  const { body, visit } = run;
  run.hicX = body.x; run.hicY = undefined;
  if (run.ride) stepOff(run, s, true); // it takes him off the board
  if (visit && visit.since === undefined) { missDoor(run, s, hic); wakes(run, HOUSE.high); return; }
  letOut(body, hic);
  tell(run, s, hic);
}
/** It is heard. */
function tell(run: Run, s: Session, { how, height, plain }: Hic, lid?: Live): void {
  s.emit({ type: 'hic', how, power: hicPower(height), big: isBig(height) || undefined });
  for (const q of run.live) if (catches(q, lid, plain)) hear(q, run.body.x + BODY.half, s.emit, height);
  const baby = run.live.find(q => q.id === 'pram' && q.caught === 0);
  if (baby && !run.fallen && !(run.visit && !run.visit.landed)) { if (run.sandwich) saveWithSandwich(run, s, baby); else if (forgiving(run)) baby.harmless = true; else fall(run, s, baby); } // band B: he has woken the baby. Nobody is hurt; every window opens
  const lamp = run.live.find(q => q.ear);
  if (lamp) { lamp.ear = undefined; s.emit({ type: 'startle' }); inItsEar(run, s, lamp); }
  wakes(run, height); answer(run, s);
}
/** On the evening when they have only just gone to sleep. */
function wakes(run: Run, height: number): void {
  if (run.tonight === 'hush' && height >= EVENING.wakes && !EVENING.sleepless.includes(run.place)) run.woken++;
}

export function step(run: Run, s: Session): void {
  run.t += STEP; run.wasX = run.body.x; run.wasY = run.body.y; ({ left: run.wasLeft, width: run.wasWidth } = camera(run)); run.wasStride = run.stride;
  for (const t of run.texts) { t.t += STEP; if (t.passed !== undefined) t.passed += STEP; }
  for (const n of run.nears) n.t += STEP;
  run.nears = run.nears.filter(n => n.t < NEAR.shows);
  for (const n of run.lids) n.t += STEP;
  run.lids = run.lids.filter(n => n.t < LID.shows);
  if (run.fallen) {
    stepFallen(run, s); rubOut(run);
    for (const q of run.sights) { q.t += STEP; if (q.hic !== undefined) q.hic += STEP; }
    for (const q of run.live) {
      q.wasX = q.x; q.wasY = q.y;
      if (q.id === 'jogger') stepThing(q, run.body.x + BODY.half, s.emit); // she has somewhere to be
    }
    return;
  }
  if (stepRare(run, s)) return;
  walk(run, s);
  for (const q of run.live) if (sneezes(q, run.body)) { run.sneezed = run.t; if (!run.visit) run.stumble = STEP; s.known.add(q.id); meets(run, s, q); s.emit({ type: 'sneeze' }); } // band B: the pollen of a flower bed throws him back
  stepSights(run, s);
  const front = run.body.x + BODY.half;
  comeAlive(run);
  if (Math.round(run.t / STEP) % PREPARE_EVERY === 0) run.street.prepare(run.body.x);
  stepThings(run.live, front, s.emit, !!run.body.nearly);
  for (const q of run.live) if (liftsPole(q, run.body)) s.emit({ type: 'watchman', up: true }); // band B: the watchman has his pole in the air
  if (onSofa(run.ride)) for (const q of run.live) if (q !== run.ride!.q && q.x - front < ASIDE.ahead) q.away = true; // whatever stands in the way steps aside for a sofa
  stepNearly(run); noticedNothing(run, s); goodMorning(run, s);
  stepAside(run, front);
  for (const q of run.live) if (q.id === 'dog' && q.caught === 0) barked(run, s);
  stepPigeons(run, s);
  takeSnacks(run, s);
  meetThings(run, s);
  if (run.ride && (run.fallen || !carry(run.ride, run.body, run.live) || run.body.flying || (run.visit && !run.visit.landed))) stepOff(run, s, run.body.flying); // the ride is over, or his own gate is
  if (!run.fallen) notice(run, s);
}

function walk(run: Run, s: Session): void {
  const { body: b, street, visit } = run, wasCured = b.cured > 0, fell = b.flying ? topOf(b) : 0, walking = street.speed(b.x);
  const speed = visit ? visitSpeed(visit, b.x, walking) : walking;
  const wants = stepBody(b, speed, (!visit || !!visit.landed) && !rests(run.ride)), hic = (visit && stepVisit(run, s)) ?? wants;
  if (fell && !b.flying) {
    run.dropping = false;
    s.emit({ type: 'land', power: clamp(fell / HIC.high) });
    if (run.chain) backOnThePavement(run, s);
    if (visit && passing(visit)) {
      visit.landed = true; b.x = visit.door + HOUSE.landing;
      land(run);
    }
  }
  const back = wasCured && b.cured === 0; // the hiccups are
  if (back && !run.sat) { s.emit({ type: 'cureEnd' }); say(run, 'note', 'curedEnd', b.x + TEXT.ahead); }
  if (back) run.sat = false;
  if (run.bed && !b.bed) { run.bed.squash = STEP; run.bed = undefined; } // it has thrown him
  if (hic) comeOut(run, s, hic);
  if (back && run.finger) press(b);
  if (!visit && b.x >= gateOf(street.at(b.x).door)) {
    arrive(run, s, street.at(b.x).door);
    if (!run.touched) goRound(run);
  }
  if (visit?.landed && sinceDoor(visit) > CAMERA.narrows) run.visit = undefined;
  if (b.holding && b.hold >= HIC.full && !run.full) { run.full = true; s.emit({ type: 'full' }); }
  if (b.holding && b.hold >= HIC.bigFrom && !run.still) { run.still = true; s.emit({ type: 'big' }); }
  footsteps(run, s, speed);
}

/** Feet. The last four before his own hic go up in pitch. */
function footsteps(run: Run, s: Session, speed: number): void {
  const b = run.body, rate = PACE.stepsPerSecond + PACE.stepsPerSpeed * speed, was = Math.floor(run.stride / Math.PI);
  if (b.flying || run.ride) return; // on a board his feet are still
  run.stride += Math.PI * rate * STEP * (run.visit?.homing ? speed / HOUSE.creep : 1); // smaller and smaller steps
  if (Math.floor(run.stride / Math.PI) === was) return;
  const coming = !b.holding && !b.water && !b.cured && (!run.visit || !!run.visit.landed), left = coming ? Math.floor((untilOwn(b) - b.clock) * rate) : PACE.countSteps;
  s.emit({ type: 'step', pitch: clamp(1 - left / PACE.countSteps) });
}

/** Things and pick-ups come to life a little before they are on the screen. */
function comeAlive(run: Run): void {
  const { body, street, seen } = run, edge = body.x + ALIVE.ahead, { left } = camera(run);
  for (const stretch of new Set([street.at(body.x), street.at(edge)])) {
    for (const t of stretch.things) if (t.x < edge && !seen.has(t.key)) { seen.add(t.key); run.live.push(wake(t)); }
    for (const t of stretch.treats) if (t.x < edge && !seen.has(t.key)) { seen.add(t.key); run.snacks.push({ ...t, wasX: t.x, wasY: t.y, t: 0, taken: 0 }); }
  }
  run.live = run.live.filter(q => !gone(q, left));
  run.snacks = run.snacks.filter(q => q.x > left - ALIVE.behind && q.taken < 1);
  run.texts = run.texts.filter(t => (t.still === undefined ? t.x > left - TEXT.stays : t.still < 1));
  for (const t of run.texts) {
    if (t.from !== undefined) { if (body.x < t.from) { t.t = 0; continue; } t.from = undefined; t.x = left; }
    if (t.still !== undefined) t.still = t.t / TEXT.houseNote;
    if (t.stay > 0 && t.x < left + TEXT.margin && (t.stay -= STEP) <= 0) t.x = left + TEXT.margin;
  }
}

/** She is heard before she can be seen. */
function goodMorning(run: Run, s: Session): void {
  const { left, width } = camera(run);
  for (const q of run.live) if (q.id === 'jogger' && !q.called && !q.away && q.x - left - width < noticeOf(q) * (run.street.speed(run.body.x) + JOGGER.speed)) { q.called = true; s.emit({ type: 'joggerHi' }); }
}

/** While he is cured, and for a moment after, nothing is in his way. */
function stepAside(run: Run, front: number): void {
  const b = run.body;
  if (b.cured > 0) run.clear = BOO.safe;
  else if (run.clear <= 0) return;
  else if (!b.flying) run.clear -= STEP;
  const reach = run.clear > 0 ? ASIDE.ahead : BOO.clear * run.street.speed(b.x); // the last ones leave him time to think
  for (const q of run.live) if (q.x - front < reach) q.away = true;
}

function takeSnacks(run: Run, s: Session): void {
  const b = run.body;
  for (const q of run.snacks) { q.wasX = q.x; q.wasY = q.y; }
  dropSandwich(run);
  for (const q of run.snacks) {
    q.t += STEP;
    if (q.taken) { q.taken += STEP / SNACK_TIME; continue; }
    if (Math.hypot(q.x - b.x, q.y - b.y - BODY.middle) > BODY.reach) continue;
    if (q.fetch && run.carry) continue; // he has only one hand free
    q.taken = STEP;
    s.emit({ type: 'pickup', id: q.id });
    if (q.fetch) { run.carry = q.fetch; continue; }
    if (q.id === 'water') { drink(b); say(run, 'note', 'water', b.x + TEXT.ahead); }
    if (q.id === 'boo') { forget(b); b.cured = BOO.lasts; say(run, 'note', 'cured', b.x + TEXT.ahead); }
    if (q.id === 'sandwich') { run.sandwich = true; say(run, 'note', 'sandwich', run.visit!.door + HOUSE.landing + TEXT.sandwich); }
  }
}

function meetThings(run: Run, s: Session): void {
  const b = run.body;
  if (b.nearly) return; // enough has happened to him
  const lid = lidUnder(run.live, b);
  if (lid) bounce(run, s, lid);
  if (run.safe > 0) { run.safe = Math.max(0, run.safe - STEP); return; }
  for (const q of run.live) {
    q.nearest = Math.min(q.nearest, clearance(q, b));
    if (!q.passed && q.x + q.w < b.x - BODY.half) leaveBehind(run, s, q);
    if (q.shoved !== undefined && q.shoved < FIRST.shoveTime) continue;
    if (boards(q, b)) { if (!run.ride) stepOn(run, s, q); continue; } // it never ends a walk
    if (getsIn(q, b) || sitsOn(q, b)) { if (!run.ride) sitIn(run, s, q); continue; } // band B: he comes down in a trolley, or on a sofa
    if (run.ride?.q === q) continue; // what carries him is not in his way
    if (inTrolley(run.ride) && hangs(q)) continue; // and in a trolley he sits too low for anything that hangs
    const at = touch(q, b);
    if (at === 'hat' && !run.hatOff && !run.hat) { run.hatOff = STEP; s.emit({ type: 'hat' }); }
    if (at !== 'body') continue;
    if (q.id === 'skateboard') continue; // he is over it, or under way
    if (q.id === 'cat' && b.flying) { scare(q, s.emit); continue; } // he comes down on it: it is off from under his feet. Only whoever walks into it falls over it
    if (rollsOver(run.ride, q)) bowl(run, s, q);
    else if (q.id === 'kerb') stumble(run, s, q);
    else if (nearly(run, s, q)) return;
    else if (!forgiving(run) && overNothing(run, q)) continue;
    else if (run.hats && fallKind(q) === 'bonk') loseHat(run, s, q);
    else if (run.sandwich) saveWithSandwich(run, s, q);
    else if (forgiving(run)) { apologise(run, s, q); run.hatOff = STEP; s.emit({ type: 'hat' }); }
    else fall(run, s, q);
    return;
  }
}

/** The dog has barked. His hiccup comes out at once, unless he is holding it in. Once in a walk he has something to say about the dog. */
function barked(run: Run, s: Session): void {
  const b = run.body, can = !run.fallen && !(run.visit && !run.visit.landed), hic = can ? bark(b) : undefined, later = can && !hic && b.flying && !b.holding && b.cured <= 0;
  s.emit({ type: 'bark', hic: !!hic || later });
  if (hic) comeOut(run, s, hic);
  if (!can || run.barked || !run.touched) return;
  run.barked = true; say(run, 'note', hic || later ? 'dog.small' : 'dog.held', b.x + TEXT.ahead + (hic ? airTime(HIC.low) * run.street.speed(b.x) : 0));
}
/** He is on a skateboard. He has met it now, whichever way round. */
function stepOn(run: Run, s: Session, q: Live): void {
  run.ride = getOn(q, run.body); s.known.add(q.id); getToKnow(s, q.id);
  s.emit({ type: 'skate', on: true, back: run.ride.back });
}
/** Band B: he comes down in a shopping trolley, and sits. It rolls. */
function sitIn(run: Run, s: Session, q: Live): void {
  const b = run.body, fell = topOf(b);
  sitDown(b); run.dropping = false;
  s.emit({ type: 'land', power: clamp(fell / HIC.high) });
  if (run.chain) backOnThePavement(run, s);
  run.ride = getOn(q, b); s.known.add(q.id); meets(run, s, q); gotPast(run, s, q); // on it is past it, for whoever the thumb came back for
  if (q.id === 'sofa') run.ride.dx = clamp(b.x - q.x - q.w / 2, -0.6, 0.6); // he sits where he came down, if that is on the seat
  s.emit(q.id === 'sofa' ? { type: 'sofa', on: true } : { type: 'trolley', on: true });
}
/** And off it. Once in a walk he has something to say: about the bins, or about which way round he was. A trolley that was not left by a hic stands on its nose and puts him down. */
function stepOff(run: Run, s: Session, hopped: boolean): void {
  const ride = run.ride!; run.ride = undefined;
  getOff(ride, run.body, hopped);
  if (onSofa(ride)) { // they put it down, and it throws him on like a lid, over the front man. If a hic took him off it, that was that
    s.emit({ type: 'sofa', on: false });
    if (!hopped && !run.fallen && !(run.visit && !run.visit.landed)) { run.ride = ride; bounce(run, s, ride.q); run.ride = undefined; }
    return;
  }
  if (inTrolley(ride)) { ride.q.tipped = !hopped; if (!hopped && !run.fallen) run.stumble = STEP; s.emit({ type: 'trolley', on: false, tipped: !hopped || undefined }); return; }
  s.emit({ type: 'skate', on: false, back: ride.back, hopped: hopped || undefined });
  if (run.fallen || run.skated || !run.touched || !(ride.back || ride.n >= SKATE.says)) return;
  run.skated = true; say(run, 'note', ride.back ? 'skate.back' : 'skate.strike', run.body.x + TEXT.ahead);
}
/** The board goes through it. A kerb does not count; a bin or a cone lies flat from now on. */
function bowl(run: Run, s: Session, q: Live): void {
  q.harmless = true;
  if (q.id === 'kerb') { if (inTrolley(run.ride) && !under(run.live, run.body)) stepOff(run, s, false); return; } // a trolley goes no further than the kerb
  q.flat = STEP; s.emit({ type: 'strike', id: q.id, n: ++run.ride!.n });
}
/** The thing that kills him also throws him. */
function bounce(run: Run, s: Session, q: Live): void {
  const b = run.body, bed = q.id === 'hammock', y = bed ? HAMMOCK.y : q.hi + q.y, x = q.x + q.w / 2, hic = bed ? goToBed(b, middleOf(q)) : throwOn(b, y), n = ++run.chain, p = s.progress;
  q.harmless = true; q.nearest = 9;
  if (bed) run.bed = q; else q.squash = STEP;
  run.dropping = false;
  run.lids.push({ x, y, n, t: 0 });
  if (run.touched) { p.lids++; p.chain = Math.max(p.chain, n); }
  s.emit({ type: 'bounce', id: q.id, n, power: hic ? hicPower(hic.height) : 0 });
  if (q.id === 'cone' && run.hats < HATS) { q.gone = true; s.emit({ type: 'hatOn', n: ++run.hats }); }
  if (q.id === 'seesaw') { q.off = 0; s.known.add(q.id); meets(run, s, q); s.emit({ type: 'seesaw' }); } // band B: over it goes, and the bin on its far end is off
  if (!hic) return; // he is lying down, or still holding it in
  run.hicX = b.x; run.hicY = y;
  tell(run, s, hic, q);
}
/** So many lids without the pavement. It is said when it is worth saying. */
function backOnThePavement(run: Run, s: Session): void {
  const n = run.chain, best = n > run.bestChain;
  run.chain = 0; run.bestChain = Math.max(run.bestChain, n);
  if (n < 2) return;
  s.emit({ type: 'pavement', n });
  if (best || n >= LID.told) say(run, 'note', 'noPavement', run.body.x + TEXT.ahead, { n }, LID.stays);
}
/** A kerb is trouble, and never the end. The one that is a present says nothing at all. */
function stumble(run: Run, s: Session, q: Live): void {
  q.harmless = true; run.stumble = STEP; s.emit({ type: 'stumble' });
  if (!q.gift) { run.tripped = run.t; shake(run.body); }
}
/** The top one takes it. */
function loseHat(run: Run, s: Session, q: Live): void {
  q.harmless = true;
  s.emit({ type: 'hatLost', left: --run.hats });
}

function leaveBehind(run: Run, s: Session, q: Live): void {
  const b = run.body;
  q.passed = true; s.known.add(q.id); meets(run, s, q); gotPast(run, s, q);
  if (q.startles && !q.away && !b.holding && !b.waiting) b.afters = Math.max(1, b.afters); // "Morning!"
  if (q.id === 'kerb' || q.nearest >= NEAR.within) return;
  const near = { x: q.x + q.w / 2, cm: Math.max(1, Math.round(q.nearest * 100)) };
  run.nears.push({ ...near, y: q.hi + q.y, t: 0 });
  s.emit({ type: 'near', ...near });
}

/** He has met it: the save knows from now on. Band B: the first one that he has got past, or into, tells him what it is called. */
function meets(run: Run, s: Session, q: Live): void {
  const first = !!FRESH[q.id]?.excuses && run.touched && !q.away && !s.progress.met.includes(q.id);
  getToKnow(s, q.id);
  if (first) say(run, 'note', `name.${q.id}`, run.body.x + TEXT.ahead);
}
/** Where he is now: another place, inside a trick, past his record. */
function notice(run: Run, s: Session): void {
  const x = run.body.x, { place, night, from } = run.street.spot(x), stretch = run.street.at(x), best = run.bestWas;
  if (run.hatOff) { run.hatOff += STEP / HAT.spin; if (run.hatOff >= 1) run.hatOff = 0; }
  if (run.stumble) { run.stumble += STEP; if (run.stumble > GAP.stumble) run.stumble = 0; }
  if (run.thumb && x > run.thumb.xEnd + TEXT.ahead) run.thumb = undefined;
  comeBack(run); teach(run, s);
  if (place !== run.place) {
    run.place = place; s.emit({ type: 'place', place });
    const at = from + HOUSE.landing + TEXT.place;
    write(run, 'place', place === 5 && night > 1 ? 'place5b' : `place${place}`, at);
    if (night !== run.night) { run.night = night; write(run, 'place', 'night', at, { n: night }); }
  }
  const tricks = stretch.zones.filter(z => x >= z.from && x < z.to).flatMap(z => z.ids);
  for (const id of tricks) if (!run.tricks.includes(id)) s.emit({ type: 'trick', id, on: true });
  for (const id of run.tricks) if (!tricks.includes(id)) s.emit({ type: 'trick', id, on: false });
  run.tricks = tricks;
  if (run.touched && !run.passedBest && x > best) { run.passedBest = true; s.emit({ type: 'record' }); }
  walkOver(run, s);
}
