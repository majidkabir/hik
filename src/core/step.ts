// One step of the walk: he moves, the street answers, and then we see who met whom.
import { drink, forget, letOut, press, stepBody, topOf, untilOwn, type Hic } from './body';
import { cameraLeft } from './camera';
import { fall, saveWithSandwich, stepFallen } from './ending';
import { apologise, forgiving, goRound } from './first';
import { gone, hear, stepThing, touch, wake } from './live';
import { clamp, hicPower, spotAt } from './physics';
import { say, type Run, type Session } from './run';
import { ALIVE, ASIDE, BODY, BOO, CAMERA, FIRST, GAP, HAT, HIC, HOUSE, PACE, SNACK_TIME, STEP, TEXT } from './tuning';
import { arrive, dropSandwich, gateOf, land, missDoor, passing, stepVisit, visitSpeed } from './visit';

/** A hic comes out, on the street or at the door, and everything near hears it. */
export function comeOut(run: Run, s: Session, hic: Hic): void {
  const { body, visit } = run;
  run.hicX = body.x;
  if (visit && visit.since === undefined) { missDoor(run, s, hic); return; }
  letOut(body, hic);
  s.emit({ type: 'hic', how: hic.how, power: hicPower(hic.height) });
  for (const q of run.live) hear(q, body.x + BODY.half, s.emit);
}

export function step(run: Run, s: Session): void {
  run.t += STEP; run.wasX = run.body.x; run.wasY = run.body.y;
  for (const t of run.texts) t.t += STEP;
  if (run.fallen) {
    stepFallen(run);
    for (const q of run.live) if (q.id === 'jogger') stepThing(q, run.body.x + BODY.half, s.emit); // she has somewhere to be
    return;
  }
  walk(run, s);
  const front = run.body.x + BODY.half;
  comeAlive(run);
  for (const q of run.live) stepThing(q, front, s.emit);
  stepAside(run, front);
  takeSnacks(run, s);
  meetThings(run, s);
  if (!run.fallen) notice(run, s);
}

function walk(run: Run, s: Session): void {
  const { body: b, street, visit } = run, wasCured = b.cured > 0, fell = b.flying ? topOf(b) : 0, walking = street.speed(b.x);
  const speed = visit ? visitSpeed(visit, b.x, walking) : walking;
  const wants = stepBody(b, speed, !visit || !!visit.landed), hic = (visit && stepVisit(run, s)) ?? wants;
  if (fell && !b.flying) {
    s.emit({ type: 'land', power: clamp(fell / HIC.high) });
    if (visit && passing(visit)) {
      visit.landed = true; b.x = visit.door + HOUSE.landing;
      land(run);
    }
  }
  const back = wasCured && b.cured === 0; // the hiccups are
  if (back) { s.emit({ type: 'cureEnd' }); say(run, 'note', 'curedEnd', b.x + TEXT.ahead); }
  if (hic) comeOut(run, s, hic);
  if (back && run.finger) press(b);
  if (!visit && b.x >= gateOf(street.at(b.x).door)) {
    arrive(run, s, street.at(b.x).door);
    if (!run.touched) goRound(run);
  }
  if (visit?.landed && b.sinceLand > CAMERA.back) run.visit = undefined;
  if (b.holding && b.hold >= HIC.full && !run.full) { run.full = true; s.emit({ type: 'full' }); }
  footsteps(run, s, speed);
}

/** Feet. The last four before his own hic go up in pitch. */
function footsteps(run: Run, s: Session, speed: number): void {
  const b = run.body, rate = PACE.stepsPerSecond + PACE.stepsPerSpeed * speed, was = Math.floor(run.stride / Math.PI);
  if (b.flying) return;
  run.stride += Math.PI * rate * STEP;
  if (Math.floor(run.stride / Math.PI) === was) return;
  const coming = !b.holding && !b.water && !b.cured && !run.visit, left = coming ? Math.floor((untilOwn(b) - b.clock) * rate) : PACE.countSteps;
  s.emit({ type: 'step', pitch: clamp(1 - left / PACE.countSteps) });
}

/** Things and pick-ups come to life a little before they are on the screen. */
function comeAlive(run: Run): void {
  const { body, street, seen } = run, edge = body.x + ALIVE.ahead, left = cameraLeft(run);
  for (const stretch of new Set([street.at(body.x), street.at(edge)])) {
    for (const t of stretch.things) if (t.x < edge && !seen.has(t.key)) { seen.add(t.key); run.live.push(wake(t)); }
    for (const t of stretch.treats) if (t.x < edge && !seen.has(t.key)) { seen.add(t.key); run.snacks.push({ ...t, t: 0, taken: 0 }); }
  }
  run.live = run.live.filter(q => !gone(q, left));
  run.snacks = run.snacks.filter(q => q.x > left - ALIVE.behind && q.taken < 1);
  run.texts = run.texts.filter(t => (t.still === undefined ? t.x > left - TEXT.stays : t.still < 1));
  for (const t of run.texts) {
    if (t.still !== undefined) t.still = t.t / TEXT.houseNote;
    if (t.stay > 0 && t.x < left + TEXT.margin && (t.stay -= STEP) <= 0) t.x = left + TEXT.margin;
  }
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
  dropSandwich(run);
  for (const q of run.snacks) {
    q.t += STEP;
    if (q.taken) { q.taken += STEP / SNACK_TIME; continue; }
    if (Math.hypot(q.x - b.x, q.y - b.y - BODY.middle) > BODY.reach) continue;
    q.taken = STEP;
    s.emit({ type: 'pickup', id: q.id });
    if (q.id === 'water') { drink(b); say(run, 'note', 'water', b.x + TEXT.ahead); }
    if (q.id === 'boo') { forget(b); b.cured = BOO.lasts; say(run, 'note', 'cured', b.x + TEXT.ahead); }
    if (q.id === 'sandwich') { run.sandwich = true; say(run, 'note', 'sandwich', run.visit!.door + HOUSE.landing + TEXT.sandwich); }
  }
}

function meetThings(run: Run, s: Session): void {
  const b = run.body;
  if (run.safe > 0) { run.safe = Math.max(0, run.safe - STEP); return; }
  for (const q of run.live) {
    if (!q.passed && q.x + q.w < b.x - BODY.half) {
      q.passed = true;
      if (q.nearest < HAT.near) s.emit({ type: 'near' });
    }
    if (q.shoved !== undefined && q.shoved < FIRST.shoveTime) continue;
    const at = touch(q, b);
    if (at === 'hat' && !run.hatOff) { run.hatOff = STEP; s.emit({ type: 'hat' }); }
    if (at !== 'body') continue;
    if (q.gift) { q.harmless = true; run.stumble = STEP; s.emit({ type: 'stumble' }); }
    else if (run.sandwich) saveWithSandwich(run, s, q);
    else if (forgiving(run)) { apologise(run, q, run.first); run.hatOff = STEP; s.emit({ type: 'hat' }); }
    else fall(run, s, q);
    return;
  }
}

/** Where he is now: another place, inside a trick, past his record. */
function notice(run: Run, s: Session): void {
  const x = run.body.x, { place, night, from } = spotAt(x), stretch = run.street.at(x), { best } = s.progress;
  if (run.hatOff) { run.hatOff += STEP / HAT.spin; if (run.hatOff >= 1) run.hatOff = 0; }
  if (run.stumble) { run.stumble += STEP; if (run.stumble > GAP.stumble) run.stumble = 0; }
  if (run.thumb && x > run.thumb.xEnd + TEXT.ahead) run.thumb = undefined;
  if (place !== run.place) {
    run.place = place; s.emit({ type: 'place', place });
    const at = from + HOUSE.landing + TEXT.place;
    say(run, 'place', place === 5 && night > 1 ? 'place5b' : `place${place}`, at);
    if (place === 1) say(run, 'place', 'night', at + TEXT.night, { n: night });
  }
  const tricks = stretch.zones.filter(z => x >= z.from && x < z.to).flatMap(z => z.ids);
  for (const id of tricks) if (!run.tricks.includes(id)) s.emit({ type: 'trick', id, on: true });
  for (const id of run.tricks) if (!tricks.includes(id)) s.emit({ type: 'trick', id, on: false });
  run.tricks = tricks;
  if (run.touched && !run.passedBest && x > best) { run.passedBest = true; s.emit({ type: 'record' }); }
}
