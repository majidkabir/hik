// One step of the walk: he moves, the street answers, and then we see who met whom.
import { hypot } from './exact';
import { heldUp, wash, bark, joinIn, drink, forget, goToBed, letOut, onDrum, press, shake, stepBody, throwHigh, throwOn, weighed, topOf, untilOwn, type Hic } from './body';
import { camera, sinceDoor } from './camera';
import { walkOver } from './chalk';
import { inItsEar, nearly, noticedNothing, noticeOf, overNothing, stepNearly } from './nearly';
import { fall, saveWithSandwich, stepFallen } from './ending';
import { apologise, comeBack, forgiving, goRound, gotPast, teach } from './first';
import { catches, clearance, drums, fallKind, gone, hear, lidUnder, liftsPole, middleOf, scare, sneezes, stepThing, stepThings, touch, wake, type Live } from './live';
import { rubOut, stepRare } from './rare';
import { boards, carry, getOff, getOn, getsIn, inTrolley, onSofa, rests, rideLeft, rollsOver, sitDown, sitsOn, under } from './skate';
import { hangs, runs } from './things';
import { stepPigeons } from './pigeons';
import { bedDown, beds, lifted, runsOff, steamed, swings, swingOff, paceIn, playBall, splashes, wades, yawns } from './far';
import { bridgeAt, comesOut, inTheLight, popsUp, raise, stepSweeper, stepYesterday, sweeps } from './far-g';
import { freshFrom } from './stretch';
import { echoes, grabs, lift, takesBags, takesRoad } from './far-c';
import { squeaking, stepSqueak } from './squeak';
import { stepPost } from './post';
import { stepBoy, stepFog } from './band-d';
import { stepFarI } from './far-i';
import { stepFarJ } from './far-j';
import { heardH, onSet, passedH, stepH } from './far-h';
import { stepKite } from './kite';
import { stepCure } from './cure';
import { hushed, snaps, stepDuckling, stepStairs, stepWind } from './far-d';
import { answer, stepSights } from './sights';
import { airTime, clamp, hicPower, isBig } from './physics';
import type { ObstacleId } from '../contract';
import { getToKnow, say, write, type Run, type Session } from './run';
import { FILM, ALARM, ALIVE, ASIDE, BALLOONS, BODY, BOO, CAMERA, EVENING, FIRST, GAP, HAMMOCK, HAT, HATS, HIC, HOUSE, JOGGER, LID, NEAR, PACE, PREPARE_EVERY, RUNS, SCAFFOLD, CEMENT, NEW, NEWS, OTHERWAY, SKATE, SNACK_TIME, STEAM, STEP, TEXT, TRAMPOLINE, UNDERPASS, WORDED, LEAVES, SQUEAK, BAND_B, BAND_F, DRAWBRIDGE, SIZE, SWEEPER, TORCH, WEDDING, YESTERDAY } from './tuning';
import { doesF, onPlank, pop, takenUp } from './far-f';
import { arrive, dropSandwich, gateOf, land, missDoor, passing, stepVisit, visitSpeed } from './visit';

/** A hic comes out, on the street or at the door, and everything near hears it. */
export function comeOut(run: Run, s: Session, hic: Hic): void {
  const { body, visit } = run; if (!visit && heldUp(body, hic)) { s.emit({ type: 'thing', id: 'gum', what: 'tight' }); if (run.gum) run.gum.tight = STEP; return; } // band I: it starts late, on a string
  run.hicX = body.x; run.hicY = lift(body, body.x) + raise(run.live, body.x) || undefined; if (body.road?.at === 'low' && !body.road.cars && !(visit && visit.since === undefined)) { run.planks = { t: 0, x: body.x }; s.emit({ type: 'thing', id: 'scaffold', what: 'knock' }); } // band C: he has hit the deck with his hat
  if (run.ride) stepOff(run, s, true); // it takes him off the board
  if (visit && visit.since === undefined) { missDoor(run, s, hic); wakes(run, HOUSE.high); return; }
  hic = weighed(body, hic); const vent = steamed(run.live, body) ? run.live.find(q => q.id === 'steam' && q.act >= 1) : undefined; // band D: over a lid that puffs
  if (vent) { hic = { ...hic, height: STEAM.high }; vent.harmless = true; did(run, s, vent, 'up'); note(run, vent.id); }
  const plank = visit && !visit.landed ? undefined : onPlank(run.live, body); if (plank) { offIt(run, s, hic, plank); return; }
  letOut(body, hic);
  const bubble = visit && !visit.landed ? undefined : takenUp(run.live, body); if (bubble) did(run, s, bubble, 'up');
  tell(run, s, hic);
}
/** It is heard. */
function tell(run: Run, s: Session, { how, height, plain }: Hic, lid?: Live): void {
  s.emit({ type: 'hic', how, power: hicPower(height), big: isBig(height) || undefined });
  heardH(run, s, height);
  if (how !== 'echo' && echoes(run.live, run.body.x)) { run.body.echo = UNDERPASS.after; run.rung = { t: 0, x: run.body.x }; } // band C: it will be back
  for (const q of run.live) if (catches(q, lid, plain)) hear(q, run.body.x + BODY.half, s.emit, height);
  const baby = run.live.find(q => (q.id === 'pram' || q.id === 'zebra') && q.caught === 0); if (baby?.id === 'zebra' && !run.fallen && !run.visit) { s.emit({ type: 'thing', id: 'zebra', what: 'kick' }); if (!run.hatOff && !run.hat) { run.hatOff = STEP; s.emit({ type: 'hat' }); } } // band I: it kicks the air, and his hat
  if (baby && !run.fallen && !(run.visit && !run.visit.landed)) { if (run.sandwich) saveWithSandwich(run, s, baby); else if (forgiving(run)) baby.harmless = true; else fall(run, s, baby); } // band B: he has woken the baby. Nobody is hurt; every window opens
  const lamp = run.live.find(q => q.ear);
  if (lamp) { lamp.ear = undefined; s.emit({ type: 'startle' }); inItsEar(run, s, lamp); }
  wakes(run, height); answer(run, s);
  if (run.paper && run.paper.off === undefined) { run.paper.off = 0; s.emit({ type: 'thing', id: 'newspaper', what: 'off' }); } // version 1.5: it blows the newspaper off his face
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
    stepFallen(run, s); rubOut(run); if (run.busker) run.busker.stop = (run.busker.stop ?? 0) + STEP;
    for (const q of run.sights) { q.t += STEP; if (q.hic !== undefined) q.hic += STEP; }
    for (const q of run.live) {
      q.wasX = q.x; q.wasY = q.y;
      if (RUNS[q.id] || q.id === 'cyclist' || q.id === 'snail') stepThing(q, run.body.x + BODY.half, s.emit); // she has somewhere to be
    }
    return;
  }
  if (stepRare(run, s)) return;
  walk(run, s);
  stepStairs(run, s); stepWind(run, s); // before anything else can make him hiccup
  for (const q of run.live) if (sneezes(q, run.body)) { run.blame = { id: q.id, t: run.t }; if (!run.visit) run.stumble = STEP; s.known.add(q.id); meets(run, s, q); s.emit({ type: 'sneeze' }); } // band B: the pollen of a flower bed throws him back
  stepSights(run, s);
  const front = run.body.x + BODY.half;
  comeAlive(run);
  for (const q of run.live) if (q.t === 0 && q.kinder && run.touched && WORDED.includes(q.id) && !s.progress.met.includes(q.id)) say(run, 'note', `name.${q.id}`, q.x + (q.id === 'film' ? FILM.crew : q.id === 'roofs' ? 1 : q.w) + NEW.named);
  for (const q of run.live) if (q.t === 0 && q.id === 'cement') q.prints = [...s.progress.memory.cement ?? []]; // and what he left in wet cement on other walks is in this piece too // version 1.5: the first one that he ever meets has its name written behind it
  if (Math.round(run.t / STEP) % PREPARE_EVERY === 0) run.street.prepare(run.body.x);
  stepThings(run.live, front, s.emit, !!run.body.nearly);
  for (const q of run.live) if (liftsPole(q, run.body)) s.emit({ type: 'watchman', up: true }); // band B: the watchman has his pole in the air
  if (onSofa(run.ride)) { const reach = Math.min(ASIDE.ahead, rideLeft(run.ride!) * run.street.speed(run.body.x) + 0.3); for (const q of run.live) if (q !== run.ride!.q && q.x - front < reach) q.away = true; } // whatever he would get to while he sits steps aside for a sofa. What stands further on stays as it is: the street has reckoned with it
  stepNearly(run); noticedNothing(run, s); goodMorning(run, s);
  stepAside(run, front);
  for (const q of run.live) if (q.id === 'dog' && q.caught === 0) barked(run, s);
  for (const q of run.live) if (q.id === 'otherhik' && q.caught === 0) { did(run, s, q, 'meet'); const hic = !run.fallen && !(run.visit && !run.visit.landed) ? joinIn(run.body) : undefined; if (hic) comeOut(run, s, hic); } // band D: both at once
  stepH(run, s); // band H. Before the pigeons, too: the cat is quicker
  stepSqueak(run, s); // before the pigeons: with the shoe on they are up before he is there
  stepPigeons(run, s);
  for (const q of run.live) if (q.id === 'football') kicked(run, s, q);
  for (const q of run.live) if (q.id === 'cement') waded(run, s, q);
  papers(run, s);
  for (const q of run.live) if (yawns(q, run.body)) { did(run, s, q, 'caught'); note(run, q.id); run.yawning = true; }
  if (run.yawning && !run.body.yawn) { run.yawning = false; s.emit({ type: 'thing', id: 'yawn', what: 'over' }); }
  for (const q of run.live) if (q.id === 'cyclist' && q.sat === 0) note(run, q.id);
  for (const q of run.live) if (q.id === 'parrot' && q.passed) note(run, q.id); // he is past the window, and nobody came // she is past, and he stood still
  beyond(run, s); alarms(run, s); floats(run, s); below(run, s); carries(run, s); climbs(run, s);
  stepBoy(run, s); stepFog(run, s);
  stepPost(run, s);
  farF(run, s);
  if (run.leaves) run.leaves = Math.max(0, run.leaves - STEP);
  stepKite(run, s);
  stepCure(run, s);
  stepDuckling(run, s); snaps(run, s); stepFarI(run, s); stepFarJ(run, s);
  takeSnacks(run, s);
  meetThings(run, s);
  if (run.ride && (run.fallen || (run.stairs && !onSofa(run.ride)) || !carry(run.ride, run.body, run.live) || run.body.flying || (run.visit && !run.visit.landed))) stepOff(run, s, run.body.flying); // the ride is over, or his own gate is
  if (!run.fallen) notice(run, s);
}

function walk(run: Run, s: Session): void {
  const { body: b, street, visit } = run, wasCured = b.cured > 0, fell = b.flying ? topOf(b) : 0, walking = street.speed(b.x) * paceIn(run.live, b);
  const speed = visit ? visitSpeed(visit, b.x, walking) : walking;
  hushed(run.live, b);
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
  if (run.lain && !b.lying) { const q = run.lain; run.lain = undefined; s.emit({ type: 'thing', id: q.id, what: 'up' }); note(run, q.id); }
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
  if (b.flying || run.ride || b.wheels) return; // on a board his feet are still
  run.stride += Math.PI * rate * STEP * (run.visit?.homing ? speed / HOUSE.creep : 1); // smaller and smaller steps
  if (Math.floor(run.stride / Math.PI) === was) return;
  const coming = !b.holding && !b.water && !b.cured && (!run.visit || !!run.visit.landed), left = coming ? Math.floor((untilOwn(b) - b.clock) * rate) : PACE.countSteps;
  s.emit({ type: 'step', pitch: clamp(1 - left / PACE.countSteps), squeak: (squeaking(run) && Math.floor(run.stride / Math.PI) % SQUEAK.every === 0) || undefined });
}

/** Things and pick-ups come to life a little before they are on the screen. */
function comeAlive(run: Run): void {
  const { body, street, seen } = run, edge = body.x + ALIVE.ahead, { left } = camera(run);
  for (const stretch of new Set([street.at(body.x), street.at(edge)])) {
    for (const t of stretch.things) if (t.x < edge && !seen.has(t.key)) { seen.add(t.key); run.live.push(wake(t)); }
    for (const t of stretch.treats) if (t.x < edge && !seen.has(t.key)) { seen.add(t.key); run.snacks.push({ ...t, wasX: t.x, wasY: t.y, t: 0, taken: 0 }); }
  }
  run.live = run.live.filter(q => !gone(q, left) || onSet(run, q));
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
  for (const q of run.live) if (q.id === 'parrot' && !q.called && !q.away && q.x - left - width < noticeOf(q) * run.street.speed(run.body.x)) { q.called = true; q.caught = 0; did(run, s, q, 'morning'); } // version 1.5: so is the parrot, and it sounds just like her
  for (const q of run.live) if (runs(q.id) && q.id !== 'otherhik' && q.id !== 'band' && !q.called && !q.away && q.x - left - width < noticeOf(q) * (run.street.speed(run.body.x) + JOGGER.speed)) { q.called = true; s.emit({ type: 'joggerHi' }); }
}

/** While he is cured, and for a moment after, nothing is in his way. */
function stepAside(run: Run, front: number): void {
  const b = run.body;
  if (b.cured > 0) run.clear = BOO.safe;
  else if (run.clear <= 0) return;
  else if (!b.flying) run.clear -= STEP;
  const reach = run.clear > 0 ? ASIDE.ahead : BOO.clear * run.street.speed(b.x); // the last ones leave him time to think
  for (const q of run.live) if (q.x - front < reach && !(q.id === 'sweeper' && q.lay !== undefined)) q.away = true;
}

function takeSnacks(run: Run, s: Session): void {
  const b = run.body;
  for (const q of run.snacks) { q.wasX = q.x; q.wasY = q.y; }
  dropSandwich(run);
  for (const q of run.snacks) {
    q.t += STEP;
    if (q.taken) { q.taken += STEP / SNACK_TIME; continue; }
    if (hypot(q.x - b.x, q.y - b.y - BODY.middle) > BODY.reach) continue;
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
  if (b.nearly || run.cut) return; // enough has happened to him
  const lid = lidUnder(run.live, b);
  if (lid?.id === 'trampoline') { throwHigh(b, lid.hi); lid.harmless = true; lid.nearest = 9; lid.squash = STEP; lid.at = b.x - lid.x; run.dropping = false; did(run, s, lid, 'throw'); say(run, 'note', 'note.trampoline', b.x + airTime(TRAMPOLINE.throws) * run.street.speed(b.x) + TEXT.ahead); } // band C
  else if (lid) bounce(run, s, lid);
  if (run.safe > 0) { run.safe = Math.max(0, run.safe - STEP); return; }
  for (const q of run.live) {
    q.nearest = Math.min(q.nearest, clearance(q, b));
    if (!q.passed && q.x + q.w < b.x - BODY.half) leaveBehind(run, s, q);
    if (q.shoved !== undefined && q.shoved < FIRST.shoveTime) continue;
    if (boards(q, b)) { if (!run.ride) stepOn(run, s, q); continue; } // it never ends a walk
    if (getsIn(q, b) || sitsOn(q, b)) { if (!run.ride) sitIn(run, s, q); continue; } // band B: he comes down in a trolley, or on a sofa
    if (runsOff(q, b)) { bounce(run, s, q); s.known.add(q.id); meets(run, s, q); gotPast(run, s, q); q.passed = true; continue; }
    if (drums(q, b)) { q.harmless = q.passed = true; q.nearest = 9; onDrum(b, q.x, q.hi); run.dropping = false; if (run.chain) backOnThePavement(run, s); did(run, s, q, 'on'); gotPast(run, s, q); continue; } // band H: it carries him from here on
    if (swings(q, b)) { swingOff(q, b); run.dropping = false; q.passed = true; did(run, s, q, 'throw'); note(run, q.id); gotPast(run, s, q); continue; } // band D: far and flat
    if (run.ride?.q === q) continue; // what carries him is not in his way
    if (inTrolley(run.ride) && hangs(q)) continue; // and in a trolley he sits too low for anything that hangs
    if (lifted(q, b)) { did(run, s, q, 'lift'); note(run, q.id); continue; }
    if (splashes(q, b)) { did(run, s, q, 'slide'); note(run, q.id); continue; }
    const bed = beds(q, b); if (bed) { bedDown(q, b, bed); run.lain = q; q.squash = STEP; did(run, s, q, bed); continue; }
    const at = touch(q, b);
    if (at === 'hat' && !run.hatOff && !run.hat) { run.hatOff = STEP; s.emit({ type: 'hat' }); }
    if (at !== 'body') continue;
    if (q.id === 'trampoline') q.struck = b.x + BODY.half > q.x + TRAMPOLINE.shed;
    if (b.float !== undefined) { pop(b); q.harmless = true; continue; } // band F: the bubble took it
    if (q.id === 'skateboard') continue; // he is over it, or under way
    if (q.id === 'cyclist') q.flat = STEP; // she wobbles, whatever becomes of him
    if (q.id === 'leaves') { rustle(run, s, q); continue; } // band B: it never ends a walk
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
/** Band B: he is in the wheelbarrow of leaves, on his feet or from above. They are over the whole picture for a second; the barrow is empty from now on. Once in a walk the house has something to say. */
function rustle(run: Run, s: Session, q: Live): void {
  q.harmless = true; q.caught = 0; q.nearest = 9; run.leaves = LEAVES.blind; s.emit({ type: 'leaves' });
  if (s.progress.met.includes('leaves') && run.touched && !run.raked) { run.raked = true; say(run, 'note', 'note.leaves', run.body.x + TEXT.ahead + LEAVES.blind * run.street.speed(run.body.x)); } // where he will be when he can read again
}
/** Version 1.5: one of the further things has done what it does to him. He has met it now, and if he falls in a moment, that is why. */
export function did(run: Run, s: Session, q: Live, what: string): void {
  s.known.add(q.id); getToKnow(s, q.id); run.blame = { id: q.id, t: run.t };
  s.emit({ type: 'thing', id: q.id, what });
}
/** Wet cement: he is in it, slower, and leaves a footprint at every stride. The last ones are kept for every walk after this. */
function waded(run: Run, s: Session, q: Live): void {
  const b = run.body;
  if (!wades(q, b)) { if (q.act) { q.act = 0; q.at = undefined; s.emit({ type: 'thing', id: q.id, what: 'out' }); note(run, q.id); } return; }
  if (!q.act) { q.act = 1; did(run, s, q, 'wade'); }
  q.at = b.x - q.x;
  if (q.lay !== undefined && Math.abs(q.at - q.lay) < CEMENT.stride) return;
  q.lay = q.at; q.prints = [...q.prints ?? [], Math.round(q.at * 100) / 100].slice(-CEMENT.most);
  if (run.touched) s.progress.memory.cement = q.prints;
}
/** A newspaper in the wind. Where it meets him it lands on his face, unless his knees are bent: then it goes over him. On his face it stays for a second, or until a hic blows it off (tell()). */
function papers(run: Run, s: Session): void {
  const b = run.body, p = run.paper;
  for (const q of run.live) if (q.id === 'newspaper' && !q.harmless && !q.away && b.x + BODY.half >= q.x) {
    q.harmless = true;
    if (b.duck >= 1 || b.cured > 0 || b.bed || b.lying || run.paper || (run.visit && !run.visit.landed)) { q.off = 0; s.emit({ type: 'thing', id: q.id, what: 'over' }); continue; }
    q.gone = true; run.paper = { t: 0 }; did(run, s, q, 'face');
  }
  if (!p) return;
  p.t += STEP;
  if (p.off === undefined) { if (p.t >= NEWS.blind) { p.off = 0; s.emit({ type: 'thing', id: 'newspaper', what: 'off' }); } return; }
  p.off += STEP / NEWS.off;
  if (p.off >= 1) { run.paper = undefined; note(run, 'newspaper'); }
}
/** Band C, the underpass: he goes in, and there is a word on the pavement about what it does; he comes out, and whatever stopped him in there, it was the echo. */
function below(run: Run, s: Session): void {
  const b = run.body;
  if (run.rung && (run.rung.t += STEP) > UNDERPASS.after) run.rung = undefined;
  for (const q of run.live) if (q.id === 'underpass' && !q.away) {
    const inside = b.x > q.x && b.x < q.x + UNDERPASS.long;
    if (inside && !q.caught) { q.caught = STEP; did(run, s, q, 'in'); if (run.touched && !run.fallen) say(run, 'note', 'seen.underpass', b.x + TEXT.ahead); }
    if (inside && run.blame?.id === q.id) run.blame.t = run.t;
    if (!inside && q.caught && !q.off && b.x > q.x) { q.off = 1; s.emit({ type: 'thing', id: q.id, what: 'out' }); note(run, q.id); }
  }
}
/** Band C, the scaffolding: he is at the foot of the plank, and takes one road or the other. At the end of it he has something to say. */
function climbs(run: Run, s: Session): void {
  const b = run.body, p = run.planks;
  if (p && (p.t += STEP) > SCAFFOLD.gives) run.planks = undefined;
  if (b.road?.at === 'up' && b.sinceLand === 0 && !b.flying) run.planks = { t: 0, x: b.x };
  for (const q of run.live) {
    const at = takesRoad(q, b); if (at) { q.caught = 0; did(run, s, q, at); }
    if ((q.id !== 'scaffold' && q.id !== 'roofs') || q.caught === undefined || q.off !== undefined) continue;
    if (run.blame?.id === q.id && b.road) run.blame.t = run.t;
    if (!b.road) { q.off = 0; s.emit({ type: 'thing', id: q.id, what: 'end' }); note(run, q.id); }
  }
}
/** Band C, her shopping: he has it as he goes by, and at her door she has it back. */
function carries(run: Run, s: Session): void {
  const b = run.body;
  for (const q of run.live) if (q.id === 'bags') {
    if (takesBags(q, b)) { q.caught = 0; did(run, s, q, 'take'); }
    if (q.caught === undefined) continue;
    q.caught += STEP;
    if (q.off !== undefined) { q.off += STEP; continue; }
    if (run.blame?.id === q.id) run.blame.t = run.t;
    if (b.laden === undefined) { q.off = 0; s.emit({ type: 'thing', id: q.id, what: 'back' }); note(run, q.id); }
  }
}
/** Band G, 3000 m and further: what they do to him, and what is said about it. */
function beyond(run: Run, s: Session): void {
  const b = run.body, { met } = s.progress, at = run.lastWas - YESTERDAY.sets; // yesterday's Hik is also there wherever the last walk ended, once they have met
  if (at - b.x < YESTERDAY.sees + 6 && at - b.x > YESTERDAY.sees + 0.6 && met.includes('yesterday') && run.lastWas > freshFrom('yesterday', met) && !run.live.some(q => q.id === 'yesterday')) run.live.push(wake({ key: 0.72, id: 'yesterday', x: at, ...SIZE.yesterday }));
  for (const q of run.live) {
    if (q.id === 'snail' && q.off === 1) note(run, q.id); // it has gone past
    if (q.id === 'torch' && !q.harmless && !q.away) { // the light, and what he does in it
      const d = q.x - b.x, visiting = !!run.visit && !run.visit.landed; if (inTheLight(d) && !q.called) { q.called = true; did(run, s, q, 'light'); }
      if (inTheLight(d) && b.flying && !visiting && !b.nearly && !b.bed && !b.lying) { seen(run, s, q); if (run.fallen) return; }
      else if (d <= TORCH.to) { q.harmless = true; s.emit({ type: 'thing', id: q.id, what: 'ok' }); note(run, q.id); }
    }
    if (q.id === 'crystal') { // one piece less in the window
      const comes = comesOut(q, b); if (q.caught !== undefined && !q.called) { q.called = true; s.known.add(q.id); getToKnow(s, q.id); run.blame = { id: q.id, t: run.t }; }
      if (comes) s.emit({ type: 'thing', id: q.id, what: comes });
      if (q.passed) note(run, q.id);
    }
    if (q.id === 'drawbridge' && !q.away) { // was it in the air that he crossed the water?
      const u = b.x - q.x; if (b.flying && !q.called && bridgeAt(q.beat ?? 0, u).gap > 0.2 && Math.abs(u - DRAWBRIDGE.middle) < 0.2) { q.called = true; did(run, s, q, 'over'); }
      if (u > q.w && !q.caught) { q.caught = 1; if (!q.called) did(run, s, q, 'dry'); note(run, q.id); }
    }
    if (q.id === 'moles') { // under his feet
      const pops = popsUp(q, b); if (pops === 'lift') { run.dropping = false; did(run, s, q, 'pop'); }
      if (q.harmless && !q.caught && !b.flying) { q.caught = 1; s.emit({ type: 'thing', id: q.id, what: 'over' }); if (q.act) note(run, q.id); }
    }
    if (q.id === 'sweeper') {
      const what = stepSweeper(q, b);
      if (what) { if (what === 'comes') did(run, s, q, what); else s.emit({ type: 'thing', id: q.id, what }); if (what !== 'comes') note(run, q.id); }
      if (q.flat && q.flat > 0.5 && !q.called) { q.called = true; if (!run.posted && !run.hat && !run.hats) run.posted = { t: 0, swept: true }; } // they'll bring it
    }
    if (q.id === 'yesterday') { const what = stepYesterday(q, b, run.street.speed(b.x), run.lastWas); if (what === 'falls') did(run, s, q, what); else if (what) s.emit({ type: 'thing', id: q.id, what }); if (what === 'past') note(run, q.id); }
    if (q.id === 'wedding' && !q.away) { // along the table
      const d = b.x - q.x, on = d > WEDDING.from && d < WEDDING.cake.at;
      if (d > -0.5 && !q.called && run.touched) { q.called = true; say(run, 'note', 'seen.wedding', b.x + TEXT.ahead); }
      if (on && q.caught === undefined) { q.caught = 0; did(run, s, q, 'up'); } else if (on && b.sinceLand === 0 && !b.flying) s.emit({ type: 'thing', id: q.id, what: 'plates' });
      if (q.passed && q.caught === 0) { q.caught = 1; s.emit({ type: 'thing', id: q.id, what: 'past' }); note(run, q.id); }
    }
  }
}
/** Band G, the torch: he has been seen, in the air. */
function seen(run: Run, s: Session, q: Live): void {
  s.emit({ type: 'thing', id: q.id, what: 'not' });
  if (run.sandwich) saveWithSandwich(run, s, q); else if (forgiving(run)) { q.harmless = true; if (run.touched) run.mercy--; } else fall(run, s, q);
}
/** Band C, balloons: he has them from the air, and when his feet are on something again they are off by themselves. */
function floats(run: Run, s: Session): void {
  const b = run.body, had = run.bunch;
  for (const q of run.live) if (grabs(q, b)) { b.floats = true; q.gone = true; run.bunch = { t: 0, x: b.x, y: b.y }; did(run, s, q, 'grab'); }
  if (!had) return;
  had.t += STEP;
  if (b.floats) { had.x = b.x; had.y = b.y; return; }
  if (had.off === undefined) { had.off = 0; s.emit({ type: 'thing', id: 'balloons', what: 'away' }); note(run, 'balloons'); }
  if ((had.off += STEP / BALLOONS.away) >= 1) run.bunch = undefined;
}
/** Band C, a car alarm: a loud hic set it off (live.ts, hear). For as long as it goes on his own hiccups are twice as high, and whatever happens to him then is the car's fault. */
function alarms(run: Run, s: Session): void {
  const b = run.body;
  for (const q of run.live) if (q.id === 'alarm' && q.caught !== undefined && q.off === undefined) { q.off = 0; b.loud = ALARM.lasts; run.alarmed = true; did(run, s, q, 'off'); }
  if (!run.alarmed) return;
  if (run.blame?.id === 'alarm') run.blame.t = run.t;
  if (b.loud) return;
  run.alarmed = false; s.emit({ type: 'thing', id: 'alarm', what: 'over' }); note(run, 'alarm');
}
/** A football: he has met it when it is kicked. A header is worth a word; a miss is worth nothing, and costs nothing. */
function kicked(run: Run, s: Session, q: Live): void {
  const what = playBall(q, run.body, s.emit);
  if (what === 'kick') { s.known.add(q.id); getToKnow(s, q.id); }
  if (what === 'header') { did(run, s, q, what); note(run, q.id); }
  if (what === 'miss') s.emit({ type: 'thing', id: q.id, what });
}
/** He has hiccuped on the plank over the trench. It swings, he looks down, and then he goes; unless he has a sandwich. */
function offIt(run: Run, s: Session, hic: Hic, q: Live): void {
  const b = run.body; b.holding = false; b.waiting = 0; b.clock = 0; b.sinceHic = 0; b.slipped = false; q.off = 0;
  s.emit({ type: 'hic', how: hic.how, power: hicPower(hic.height) }); did(run, s, q, 'swings');
  if (run.sandwich) saveWithSandwich(run, s, q); else if (forgiving(run)) q.harmless = true; else { b.over = { t: 0, to: q.x + q.w }; fall(run, s, q); }
}
/** What they do before he is there. It is no meeting yet, and nothing to blame. */
const BEFORE = ['unrolls', 'plays', 'jet'];
/** Band F, from 2500 m: the things there do what they do (far-f.ts). */
function farF(run: Run, s: Session): void {
  const b = run.body;
  if (run.visit && !run.visit.landed) { b.springs = undefined; return; } // at his own door he takes them off
  if (b.sprung && b.airT === 0) { run.blame = { id: 'springs', t: run.t }; s.emit({ type: 'thing', id: 'springs', what: 'bounce' }); }
  doesF(run.live, run.body, (q, what) => { if (BEFORE.includes(what)) s.emit({ type: 'thing', id: q.id, what }); else did(run, s, q, what); });
}
/** What the house, or the artist, has to say about it: once in a walk, on the pavement in front of him. */
export function note(run: Run, id: ObstacleId): void {
  if (run.fallen || !run.touched || run.noted.includes(id)) return;
  run.noted.push(id); say(run, 'note', `note.${id}`, run.body.x + TEXT.ahead);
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
  run.lids.push({ x, y: y + lift(b, x), n, t: 0 });
  if (run.touched) { p.lids++; p.chain = Math.max(p.chain, n); }
  s.emit({ type: 'bounce', id: q.id, n, power: hic ? hicPower(hic.height) : 0 });
  if (q.id === 'cone' && run.hats < HATS) { q.gone = true; s.emit({ type: 'hatOn', n: ++run.hats }); }
  if (q.id === 'seesaw') { q.off = 0; s.known.add(q.id); meets(run, s, q); s.emit({ type: 'seesaw' }); } // band B: over it goes, and the bin on its far end is off
  if (!hic) return; // he is lying down, or still holding it in
  run.hicX = b.x; run.hicY = y + lift(b, b.x);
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
  q.harmless = true;
  const machine = q.gift ? undefined : run.live.find(sweeps), b = run.body;
  if (machine) { // band G: and right behind him there is a street sweeper
    machine.flat = STEP; wash(b, b.x + SWEEPER.on, SWEEPER.high, SWEEPER.washes); run.clear = SWEEPER.dry; for (const o of run.live) if (o.id !== 'sweeper' && o.x - b.x < SWEEPER.on + ASIDE.ahead) o.away = true;
    did(run, s, machine, 'gulp'); return;
  }
  run.stumble = STEP; s.emit({ type: 'stumble' });
  if (!q.gift) { run.tripped = run.t; shake(run.body); }
}
/** The top one takes it. */
function loseHat(run: Run, s: Session, q: Live): void {
  q.harmless = true;
  s.emit({ type: 'hatLost', left: --run.hats });
}

function leaveBehind(run: Run, s: Session, q: Live): void {
  const b = run.body;
  q.passed = true; s.known.add(q.id); meets(run, s, q); gotPast(run, s, q); passedH(run, s, q);
  if (q.id === 'lead') q.off = 0; // the dog looks up after him
  if (q.id === 'scooters' && !q.away && q.kid === 2) s.emit({ type: 'thing', id: q.id, what: 'whee' }); // band C: he has got over all three
  if (q.startles && !q.away && !b.holding && !b.waiting) b.afters = Math.max(1, b.afters); // "Morning!"
  if (q.id === 'kerb' || q.nearest >= NEAR.within) return;
  const near = { x: q.x + q.w / 2, cm: Math.max(1, Math.round(q.nearest * 100)) };
  if (q.id === 'wedding') near.x = q.x + WEDDING.cake.at + WEDDING.cake.w / 2;
  run.nears.push({ ...near, y: q.hi + q.y + lift(b, near.x), t: 0 });
  s.emit({ type: 'near', ...near });
}

/** He has met it: the save knows from now on. Band B: when he has got past one, or on to it, the house or the artist has a word about it, once in a walk. */
function meets(run: Run, s: Session, q: Live): void {
  getToKnow(s, q.id);
  if ((BAND_B.includes(q.id) || BAND_F.includes(q.id)) && !q.away && !(q.id === 'scooters' && q.kid !== 2) && !(q.id === 'marathon' && (q.nth ?? 0) < 5)) note(run, q.id); // when all three are behind him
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
    if (night !== run.night) { run.night = night; write(run, 'place', 'night', at, { n: night }); if (night === OTHERWAY.night) write(run, 'note', 'seen.otherway', at + TEXT.seen, undefined, TEXT.stay.place); } // when the name of the place has gone: the artist has noticed, too
  }
  const tricks = stretch.zones.filter(z => x >= z.from && x < z.to).flatMap(z => z.ids);
  for (const id of tricks) if (!run.tricks.includes(id)) s.emit({ type: 'trick', id, on: true });
  for (const id of run.tricks) if (!tricks.includes(id)) s.emit({ type: 'trick', id, on: false });
  run.tricks = tricks;
  if (run.touched && !run.passedBest && x > best) { run.passedBest = true; s.emit({ type: 'record' }); }
  walkOver(run, s);
}
