// The picture of a run that drawing and sound get. Nothing here changes anything.
import type { GameView, HikMode, HikView, HouseView, NearlyView, ObstacleView } from '../contract';
import { hitHeight, untilOwn } from './body';
import { camera } from './camera';
import { asleep } from './ending';
import { tidiness } from './evening';
import { riding } from './rare';
import { inTrolley, onSofa, rests } from './skate';
import { bikeFlat, shy, type Live } from './live';
import { boyOf, fogView } from './band-d';
import { breathOf, buskerView, farIView } from './far-i';
import { farJView } from './far-j';
import { doorAt, doorsAt, rampY, steamAt } from './far-e';
import { carViews, cutView, trainView, viewH, wheelsView, windViews } from './far-h';
import { bucketAt, lightAt } from './way';
import { marksOf } from './marks';
import { calmAt } from './belts';
import { viewF } from './far-f';
import { noticeOf } from './nearly';
import { clamp, lerp, ownEvery, smooth } from './physics';
import type { Progress, Run } from './run';
import { lift } from './far-c';
import { beamAt, bridgeAt, hillsOf, paleOf, raise, shopOf, sweepOf } from './far-g';
import { stairsUnder } from './far-d';
import { GUM, STAIRS, BLOWER, BUCKET, GEESE, SCOOTERS, PHOTO, DUCKLING, ALARM, BAGS, BODY, CYCLIST, FOOTBALL, HOSE, MATTRESS, NEWS, PUDDLE, RUNS, SCAFFOLD, SPRINKLER, TRAMPOLINE, UNDERPASS, YAWN, BIKES, BOO, CAT, FALL, FIRST, GAP, GHOST, HAMMOCK, HIC, HOUSE, LAMP, LID, NEARLY, SLIP, STEP, TEXT, WRONG, FLOWERS, GATE, LEAD, PRAM, SEESAW, TROLLEY, WATCHMAN, CURE, KITE, LEAVES, LETTERBOX, MOWER, SQUEAK, BUS, DRONE, GNOMES, OTHER, PAPERS, SWING, WEDDING } from './tuning';
import { gateOf, keyMetres } from './visit';

const TORN = 0.1; // of the screen: how wide the torn edge between two places can be

export function viewOf(run: Run, progress: Progress, part: number): GameView {
  const { body: b, street } = run, x = lerp(run.wasX, b.x, part), { left, width } = camera(run), streetW = lerp(run.wasWidth, width, part), camX = lerp(run.wasLeft, left, part), right = camX + streetW;
  const spot = street.spot(camX - TORN * streetW); // the place at the left edge: where one place is torn off and the next begins goes by like everything else, and is gone before the old one is
  const lifted = Math.max(tidiness(run), riding(run) ? 0 : b.cured === Infinity ? 1 : b.cured > 0 ? Math.min((BOO.lasts - b.cured) / BOO.blink, 1) : 0), stretch = street.at(x), next = street.spot(spot.door);
  return {
    tonight: run.tonight, nextDoor: run.tonight === 'none' && camX < WRONG.door + HOUSE.width ? run.visit?.wrong ?? -1 : undefined,
    sights: run.sights.map(({ id, x: from, t, hic }) => ({ id, x: from, t, hic })), rare: run.rare && { ...run.rare },
    best: run.touched && run.bestWas > run.from ? run.bestWas : undefined,
    t: run.t, dist: Math.max(0, x), night: spot.night, place: spot.place,
    placeBlend: clamp((right - spot.door) / streetW, 0, 1 + TORN),
    tricks: run.tricks, camX, streetW,
    hik: hikView(run, x, part),
    obstacles: [...buskerView(run, x), ...boyView(run, x), ...run.live.flatMap(q => thingViews(run, q, part))],
    pickups: run.snacks.map(q => ({ ...q, x: lerp(q.wasX, q.x, part), y: lerp(q.wasY, q.y, part) })),
    house: houseView(run, x, camX, streetW),
    marks: marksOf(run).map(m => (m.kind !== 'coneX' && !run.fallen && raise(run.live, m.x) ? { ...m, y: (m.y ?? 0) + raise(run.live, m.x) } : m)).map(m => (m.kind === 'x' && m.x > right - TEXT.margin ? { ...m, x: right - TEXT.margin, edge: true } : m)),
    texts: run.texts.filter(t => t.from === undefined && (!run.thumb || t.style !== 'place')).map(t => (t.still !== undefined || (t.stay > 0 && t.x < camX + TEXT.margin) ? { ...t, x: camX + TEXT.margin } : t)),
    fog: fogView(run, x), cut: cutView(run),
    leaves: run.leaves ? 1 - run.leaves / LEAVES.blind : undefined,
    boo: lifted, hitStop: run.fallen ? (run.fallen.kind === 'out' ? Math.max(0, run.fallen.t - NEARLY.looks) : run.fallen.t) : 0, // the pencil waits until he has understood
    slopeAt: street.ground,
    seed: run.seed, missed: progress.missed,
    nears: run.nears, lids: run.lids, coming: comingUp(run, x, right),
    nextPlace: next.place, nextNight: next.night, placeFrom: spot.from, placeTo: spot.door, doorAt: stretch.door,
    dejaVu: stretch.dejaVu,
    thumb: run.thumb && { x: run.thumb.x, xEnd: run.thumb.xEnd, down: x >= run.thumb.x && x < run.thumb.xEnd },
    blind: run.paper && clamp(Math.min(1, run.paper.t / NEWS.in) * (1 - (run.paper.off ?? 0))),
    hat: run.hat && { x: lerp(run.hat.wasX, run.hat.x, part), y: lerp(run.hat.wasY, run.hat.y, part), t: run.hat.t, back: run.hat.back },
    slip: run.slip && !run.fallen && !run.home && run.t < run.slip.stays + SLIP.goes ? { key: run.slip.key, vars: run.slip.vars, t: run.t, stays: run.slip.stays } : undefined, // a new fall has an excuse of its own
  };
}

/** Things that need an early touch and are just about to come into the picture. */
function comingUp(run: Run, x: number, right: number): GameView['coming'] {
  const v = run.street.speed(x);
  return run.live.filter(q => noticeOf(q) && !q.away && q.x > right).map(q => ({ id: q.id, in: (q.x - right) / (v + (RUNS[q.id]?.speed ?? 0)), of: noticeOf(q) })).filter(c => c.in < c.of);
}

function modeOf(run: Run): HikMode {
  const { fallen, visit, body } = run;
  if (fallen) return asleep(run) > 0 ? 'asleep' : fallen.t < FALL.sit ? 'fall' : 'sit';
  if (visit && !visit.landed) return 'visit';
  if (body.flying) return 'air';
  return body.cured > 0 ? 'cured' : 'walk';
}

/** Band D: on the backs of the gnomes he is as high as they are. */
const upTheGnomes = (run: Run, x: number): number => { const q = run.live.find(q => q.id === 'gnomes' && q.caught !== undefined && !q.away && x > q.x && x < q.x + q.w); return q && !run.fallen ? rampY(x - q.x) : 0; };

function hikView(run: Run, x: number, part: number): HikView {
  const { body: b, fallen } = run;
  return {
    x, y: Math.max(lerp(run.wasY, b.y, part), upTheGnomes(run, x)) + lift(b, x) + raise(run.live, x), floor: lift(b, x) + raise(run.live, x) || undefined, road: b.road?.at, vy: b.vy, speed: run.street.speed(x), mode: modeOf(run),
    holding: b.holding, hold: b.holding ? b.hold : 0, holdLimit: b.limit,
    strain: b.holding ? clamp((b.hold - HIC.full) / (b.limit - HIC.full)) : 0,
    hitH: hitHeight(b), stride: lerp(run.wasStride, run.stride, part),
    airT: b.flying ? clamp(b.airT / b.airFor) : 0,
    spin: b.flying && b.slipped ? smooth(b.airT / b.airFor) * Math.PI * 2 : 0,
    sinceHic: b.sinceHic, sinceLand: b.sinceLand,
    slope: -run.street.lean(x), hatOff: run.hatOff,
    sandwich: run.sandwich, safe: run.safe,
    fall: fallen && { kind: fallen.kind, t: fallen.t, by: fallen.by, key: fallen.key },
    nearly: run.nearly && nearlyView(run), over: b.over && (fallen ? 1 : Math.min(1, b.over.t / NEARLY.look.grace)),
    hats: run.hats, inBed: b.bed && b.bed.t / HAMMOCK.time, big: (b.holding && b.hold >= HIC.bigFrom) || undefined,
    stumble: run.stumble ? run.stumble / GAP.stumble : undefined,
    paper: run.paper && { ...run.paper }, lift: stairsUnder(run.live, x, b.flying) || undefined, skip: run.stairs && run.stairs.t < STAIRS.skips ? run.stairs.t / STAIRS.skips : undefined, yawn: run.stairs ? undefined : b.yawn, loud: b.loud, laden: b.laden === undefined ? undefined : clamp(1 - b.sinceHic / BAGS.heavy), bunch: run.bunch && { ...run.bunch, strain: b.floats && b.vy <= 0 ? clamp(-b.vy / 1.5) : 0 }, slides: b.slide,
    washed: b.lying?.washes && clamp(b.lying.t / b.lying.washes),
    lies: b.lying && !b.lying.washes ? { p: clamp(b.lying.t / MATTRESS.lies), soft: b.lying.soft } : undefined,
    breath: breathOf(run),
    bus: run.live.find(q => q.id === 'bus' && !q.away && x > q.x + BUS.inside[0] && x < q.x + BUS.inside[1])?.key,
    sofa: run.ride && onSofa(run.ride) ? { key: run.ride.q.key, t: run.ride.t } : undefined,
    wheels: wheelsView(run, x), train: trainView(run), sprinkles: run.sprinkles, duckling: run.duckling?.t, wind: (b.wind ?? 1) < 1 || undefined, tail: (b.wind ?? 1) > 1 || undefined, springs: b.springs ? { left: b.springs, bounce: b.sprung ? clamp(b.airT / b.airFor) : undefined } : undefined, due: dueOf(run, part), squeak: run.squeak || undefined, bare: !!run.posted || undefined, board: run.ride && !inTrolley(run.ride) && !onSofa(run.ride) ? { t: run.ride.t, back: run.ride.back, n: run.ride.n } : undefined,
    cart: run.ride && inTrolley(run.ride) ? { key: run.ride.q.key, t: run.ride.t } : undefined,
  };
}

/**
 * He feels his own hic coming: seconds until the step in which it comes out, in the last moments before it. Nothing where none can come by itself:
 * held in, in the air or in bed, after water, cured, at a door, fallen. Counted in steps with the reckoning of stepBody(), so it is exact, and 0 in the last picture before it.
 * If he will be at his gate first, it will not come: from there on the key counts.
 */
function dueOf(run: Run, part: number): number | undefined {
  const { body: b, visit, street } = run;
  if (run.fallen || run.home || rests(run.ride) || b.yawn || b.ticks || b.inside || b.flying || b.bed || b.holding || b.water > 0 || b.cured > 0 || (visit && !visit.landed)) return undefined;
  if (b.late !== undefined) return Math.max(0, b.late - part * STEP); // band I: on its string
  if (b.calm) return b.cold && b.calm < HIC.feels ? Math.max(0, b.calm - part * STEP) : undefined; // band I: none for a while, and then two
  if (untilOwn(b) - b.clock > HIC.feels + STEP) return undefined; // not for a long while
  const gate = visit ? Infinity : gateOf(street.at(b.x).door), every = b.afters > 0 ? (): number => HIC.afterEvery : ownEvery;
  for (let x = b.x, clock = b.clock, over = b.over, steps = 1; (steps - 1) * STEP < HIC.feels; steps++) {
    if (over && x >= over.to) over = undefined;
    x += street.speed(x) * STEP * (over ? NEARLY.look.slow : 1); clock += STEP;
    if (clock >= every(x)) return (steps - part) * STEP + (b.gum ? GUM.late : 0);
    if (x >= gate || run.live.some(q => q.id === 'stairs' && !q.away && x >= q.x && x < q.x + q.w) || calmAt(street.at(x).belts, x)) return undefined; // nor on the stairs // or he will be on a red carpet
  }
  return undefined;
}

/** The pedestrian light: which man is lit, the flashing before it turns, and how far the car is out. Before its round has begun it is green. */
function crossingView(q: Live): Pick<ObstacleView, 'light' | 'change' | 'car'> {
  if (q.caught === undefined) return { light: 'green' };
  const { red, warn, car } = lightAt(q.beat ?? 0, q.caught);
  return { light: red ? 'red' : 'green', change: warn, car: car || undefined };
}

function nearlyView({ nearly: n, body: b }: Run): NearlyView | undefined {
  return n && { id: n.id, way: n.way, p: b.nearly ? clamp(b.airT / b.airFor) : 1, t: n.t, after: n.after, x: n.q.x, w: n.q.w, top: n.q.hi };
}

/** Band B: what a letterbox is doing with his hat. */
function postView(run: Run, q: Live): NonNullable<ObstacleView['post']> {
  const b = run.body, from: [number, number] = [b.x - q.x, b.y + BODY.stand], p = run.posted, done = q.caught !== undefined;
  if (q.gives) return { want: 0, from, give: done ? clamp(q.caught! / LETTERBOX.gives) : undefined };
  return { want: done || p ? 0 : q.act, from, eat: done ? clamp(q.caught! / LETTERBOX.eats) : undefined, full: done && q.caught! >= LETTERBOX.eats && !!p && p.back === undefined };
}
/** Band C: the photographer's fingers, his flash, and the picture. */
function shotView(q: Live): ObstacleView['shot'] {
  if (q.caught === undefined) return { count: 0 };
  const t = q.caught - 3 * PHOTO.count;
  return t < 0 ? { count: Math.min(3, Math.ceil(-t / PHOTO.count)) as 1 | 2 | 3 } : { count: t < PHOTO.flash ? 1 : 0, flash: t < PHOTO.flash ? Math.max(0.01, t / PHOTO.flash) : undefined, got: t > PHOTO.flash + PHOTO.shows ? clamp((t - PHOTO.flash - PHOTO.shows) / PHOTO.rises) : undefined };
}
/** Band D: the paper boy, beside the way, with his arm back or just empty. */
function boyView(run: Run, x: number): ObstacleView[] {
  const boy = boyOf(run);
  return boy ? [{ key: 7e8 + run.boy!.xs[0]!, id: 'paperboy', x: x + boy.at, w: 1.3, lo: 0, hi: 1.3, t: run.boy!.t, act: 0, boy: { wind: boy.wind, beat: boy.beat } }] : [];
}
/** Band D: the drone is over his head for as long as it goes with him, and waits where he will be until then. */
function droneView(q: Live, x: number, v: number): Partial<ObstacleView> {
  const end = q.x + q.w, at = clamp(x, q.x + 0.2, end), w = 0.8;
  return { x: at - w / 2, w, stays: Math.max(0, end - at) / v, leaves: q.off === undefined ? undefined : clamp(q.off / DRONE.away) };
}
function thingViews(run: Run, q: Live, part: number): ObstacleView[] {
  const x = lerp(run.wasX, run.body.x, part);
  if (((q.id === 'cyclist' || q.id === 'paperboy') && q.caught === undefined) || (q.id === 'snail' && q.off === undefined) || (q.id === 'sweeper' && q.lay === undefined)) return []; // she is not there until she rings
  const { fallen, body } = run, y = lerp(q.wasY, q.y, part), woken = q.id === 'hammock' && fallen?.kind === 'woken' && Math.abs(q.x + q.w / 2 - body.x) < q.w;
  const real: ObstacleView = {
    key: q.key, id: q.id, x: q.id === 'newspaper' ? (q.off === undefined ? q.x + NEWS.speed * Math.max(0, q.x - body.x - BODY.half) / run.street.speed(body.x) : q.x - NEWS.speed * q.off) : lerp(q.wasX, q.x, part), w: q.w,
    lo: q.id !== 'lamp' ? q.lo : lerp(LAMP.straight, q.lo + (q.deck ?? 0), shy(q) ? 0 : smooth(q.act)), deck: q.deck, hi: q.hi, t: q.t,
    y: y + (q.level === 'up' && !q.deck ? SCAFFOLD.h : 0) || undefined, act: woken ? clamp(fallen.t / FALL.wakes) : q.act,
    fallen: q.id === 'bikes' && q.caught !== undefined ? Array.from({ length: BIKES.n }, (_, i) => bikeFlat(q, i)) : undefined,
    asleep: q.asleep, wet: q.wet, word: q.word, aside: q.aside || undefined, plank: q.plank || undefined,
    squash: q.squash ? 1 - q.squash / LID.squash : undefined, startled: shy(q) || undefined, guest: q === run.bed && body.bed ? body.bed.t / HAMMOCK.time : undefined, gone: q.gone || undefined,
    nearly: run.nearly?.q === q ? nearlyView(run) : undefined,
    shoved: q.shoved === undefined ? undefined : clamp(q.shoved / FIRST.sorry),
    beat: q.id === 'sprinkler' && q.caught !== undefined ? ((q.beat ?? 0) + q.caught) % (SPRINKLER.on + SPRINKLER.off) : undefined,
    ...(q === run.lain && body.lying ? { guest: clamp(body.lying.t / MATTRESS.lies), at: body.lying.to - q.x } : {}),
    ...(q.id === 'puddle' && q.caught !== undefined ? { squash: clamp(1 - q.caught / PUDDLE.splash) || undefined, at: q.at, slid: Math.max(0.2, (q.at ?? 0) + PUDDLE.slide - q.w) } : {}),
    ...(q.id === 'cyclist' && q.flat ? { squash: clamp(1 - q.flat / CYCLIST.wobbles) || undefined, flat: undefined } : {}),
    ball: q.ball && { x: q.ball.x - q.x, y: q.ball.y, spin: (q.ball.back === undefined ? -11 : 9) * q.ball.t, back: q.ball.back !== undefined || undefined },
    mood: q.mood && (q.sat ?? 0) < FOOTBALL.cheers ? q.mood : undefined,
    off: q.off, sat: q.sat, prints: q.prints, flat: q.flat ? clamp(q.flat / CAT.falls) : undefined,
    ...(q.id === 'beachball' ? { squash: q.caught === undefined ? undefined : clamp(1 - q.caught / 0.18) || undefined, tall: q.tall, at: q.x - body.x - BODY.half } : {}),
    ...(q.id === 'trampoline' ? { squash: q.squash ? 1 - q.squash / TRAMPOLINE.rings : undefined, at: q.at } : {}),
    ...(q.id === 'underpass' ? { w: UNDERPASS.long, act: run.rung ? run.rung.t / UNDERPASS.after : 0, at: run.rung && run.rung.x - q.x } : {}),
    ...(q.id === 'bags' ? { act: q.harmless ? 0.5 : 0, off: undefined } : {}),
    ...(q.id === 'scaffold' ? { squash: run.planks ? 1 - run.planks.t / SCAFFOLD.gives : undefined, at: run.planks && run.planks.x - q.x } : {}),
    ...(q.id === 'alarm' && q.caught !== undefined ? { off: clamp((q.caught - ALARM.lasts) / ALARM.shame) } : {}),
    ...farIView(run, q, lerp(run.wasX, body.x, part)), ...farJView(q, lerp(run.wasX, body.x, part)),
    ...(q.id === 'hose' && q.caught !== undefined && q.caught < HOSE.tell ? { off: q.caught / HOSE.tell } : {}),
    ...(q.id === 'yawn' && q.caught !== undefined ? { off: clamp((q.caught - YAWN.tell + YAWN.comes) / YAWN.comes), at: q.x - body.x } : {}),
    ...(q.id === 'crossing' ? crossingView(q) : {}),
    ...(q.id === 'lead' ? { tug: q.caught === undefined || q.passed ? undefined : clamp(q.caught / LEAD.pulls), glad: q.off !== undefined && q.off < LEAD.glad ? Math.sin(Math.PI * q.off / LEAD.glad) : undefined, off: undefined } : {}),
    ...(q.id === 'watchman' && q.caught !== undefined ? { wake: clamp(q.caught / WATCHMAN.wakes), lift: q.lo > 0 ? 1 : q.act } : {}),
    ...(q.id === 'flowers' ? (q.caught === undefined ? { puff: clamp(1 - (q.x + FLOWERS.at - body.x) / FLOWERS.warns) || undefined } : { blown: q.caught < FLOWERS.lies ? 1 - q.caught / FLOWERS.lies : undefined }) : {}),
    ...(q.id === 'seesaw' ? { tilt: q.off === undefined ? 1 : lerp(1, -1, smooth(q.off / SEESAW.tips)), fling: q.off === undefined ? undefined : clamp(q.off / SEESAW.flies) } : {}),
    ...(q.id === 'trolley' ? { tip: q.tipped ? clamp((q.caught ?? 0) / TROLLEY.tips) : undefined } : {}),
    ...(q.id === 'pram' ? { stir: q.stir !== undefined && q.stir < PRAM.turns ? q.stir / PRAM.turns : undefined, awake: q.caught !== undefined && fallen?.by === 'pram' ? clamp(fallen.t / PRAM.wakes) : undefined } : {}),
    ...(q.id === 'gate' ? { open: q.caught === undefined ? undefined : clamp(q.caught / GATE.opens), heard: q.heard !== undefined && q.heard < GATE.shows ? q.heard / GATE.shows : undefined, deaf: q.deaf !== undefined && q.caught === undefined && q.deaf < GATE.shrugs ? q.deaf / GATE.shrugs : undefined } : {}),
    ...(q.id === 'mower' && q.caught !== undefined ? { round: ((q.beat ?? 0) + q.caught) % (MOWER.in + MOWER.out) } : {}),
    ...(q.id === 'letterbox' ? { post: postView(run, q) } : {}),
    ...(q.id === 'leaves' && q.caught !== undefined ? { burst: 1 - clamp(q.caught / LEAVES.settles) } : {}),
    ...(q.id === 'kite' ? { string: { w: KITE.w, lo: KITE.lo, hi: KITE.hi } } : {}),
    ...(q.id === 'cure' ? { cure: { talk: q.caught !== undefined ? 1 : 0.9 * clamp((CURE.tells - (q.x - run.body.x - BODY.half)) / CURE.talks), verdict: q.caught === undefined ? undefined : q.did ? 'did' as const : 'didnt' as const } } : {}),
    ...(q.id === 'wedding' ? { at: !q.away && body.x > q.x && body.x < q.x + q.w ? body.x - q.x : undefined, off: fallen?.by === 'wedding' ? clamp(fallen.t / WEDDING.falls) : undefined } : {}),
    ...(q.id === 'yesterday' ? { pale: paleOf(q, body.x), sat: undefined, off: undefined } : {}),
    ...(q.id === 'torch' ? { beam: beamAt(q, q.x - body.x, fallen?.by === 'torch' ? fallen.t : undefined) } : {}),
    ...(q.id === 'crystal' ? { shop: shopOf(q, body) } : {}),
    ...(q.id === 'drawbridge' ? { bridge: bridgeAt(q.beat ?? 0, body.x - q.x) } : {}),
    ...(q.id === 'moles' ? { hills: hillsOf(q, body.x), act: 0 } : {}),
    ...(q.id === 'sweeper' ? { sweep: sweepOf(q), at: undefined, flat: undefined, off: undefined } : {}),
    ...(q.id === 'snail' ? { squash: q.shy ? clamp(q.shy / 0.15) : undefined } : {}), // band G
    ...(q.id === 'duckling' && q.mother ? { home: clamp((q.caught ?? 0) / DUCKLING.home) } : {}),
    ...(q.id === 'stairs' && run.stairs?.q === q ? { lit: clamp(Math.floor((body.x - q.x) / STAIRS.tread), 0, 11), since: clamp(run.stairs.t / STAIRS.lit) } : {}),
    ...(q.id === 'blower' ? { blow: { rev: q.caught === undefined || q.act ? 0 : 1, on: !q.act ? 0 : q.off === undefined ? 1 : clamp(1 - q.off / BLOWER.stops) } } : {}),
    ...(q.id === 'scooters' ? { kid: q.kid ?? 0, bell: q.caught !== undefined ? clamp(2 - 2 * q.caught / SCOOTERS.bell) : undefined, whee: q.off !== undefined && !fallen && q.off < SCOOTERS.glad ? Math.min(1, 3 * Math.sin(Math.PI * q.off / SCOOTERS.glad)) : undefined, off: undefined } : {}),
    ...(q.id === 'bucket' ? { swing: { angle: bucketAt(q.beat ?? 0, q.caught ?? 0).angle, speed: Math.cos(Math.PI * 2 * ((q.beat ?? 0) + (q.caught ?? 0)) / BUCKET.every) } } : {}),
    ...(q.id === 'geese' ? { wary: clamp((5 - q.x + body.x) / 2), act: q.caught !== undefined && q.caught > GEESE.lasts ? Math.max(0, 1 - (q.caught - GEESE.lasts) / 0.4) : q.act } : {}),
    ...(q.id === 'photo' ? { shot: shotView(q) } : {}),
    ...(q.id === 'otherhik' ? { off: undefined, both: q.caught !== undefined && q.caught < OTHER.hops ? q.caught / OTHER.hops : undefined } : {}),
    ...(q.id === 'paperboy' ? { bundle: Math.min(2, q.caught! / PAPERS.flies), from: (boyOf(run)?.at ?? PAPERS.ahead) + body.x - q.x } : {}),
    ...(q.id === 'steam' && q.caught !== undefined ? { puff: steamAt(q.beat ?? 0, q.caught).p } : {}),
    ...(q.id === 'swing' ? { swung: q.off === undefined ? -0.55 * smooth(clamp((SWING.pulls - (q.x - body.x)) / (SWING.pulls - 1))) : clamp(q.off / SWING.rings) } : {}),
    ...(q.id === 'gnomes' ? { act: 0, sway: q.caught === undefined ? q.act : 0, tipped: q.caught === undefined ? 0 : Math.min(GNOMES.n, q.caught / GNOMES.each) } : {}),
    ...(q.id === 'bus' ? doorsAt(q.caught) : {}),
    ...(q.id === 'drone' ? { ...droneView(q, body.x, run.street.speed(body.x)), bonk: fallen?.by === 'drone' ? clamp(1 - fallen.t / DRONE.bonk) : undefined } : {}),
    ...(q.id === 'garage' ? { roll: doorAt(q.beat ?? 0, q.caught ?? 0) } : {}),
    f: viewF(q, body, run.t),
    ...viewH(q, body.x), // band H
    ...(q.id === 'squeak' ? { unwrapped: q.caught === undefined ? undefined : clamp(q.caught / SQUEAK.opens) } : {}),
  };
  if (q.id === 'roofs') return carViews(real, q, run, x);
  if (q.id === 'wind') return windViews(real, q, body.x);
  if (q.id === 'bags' && q.harmless) return [real, { ...real, key: q.key + 0.25, x: q.x + BAGS.far, act: 1, off: clamp((q.off ?? 0) / BAGS.thanks) }]; // band C: and there she is again, at her door
  if (q.ghost === undefined) return [real];
  // holding shuts one eye, and the copy goes
  const seen = clamp(body.holding ? 1 - body.hold / GHOST.fade : body.sinceHeld / GHOST.fade);
  return [real, { ...real, key: -q.key, x: real.x + q.ghost, ghost: seen, act: 0, y: undefined, hi: q.lies, lo: q.id === 'lamp' ? LAMP.straight : q.lo }];
}

function houseView(run: Run, x: number, camX: number, streetW: number): HouseView | undefined {
  const { visit: v, body, gag } = run, sleeping = asleep(run);
  if (sleeping > 0) { // she has found him
    const k = smooth(sleeping / FALL.houseIn);
    return { x: lerp(camX - HOUSE.width - 1, body.x - FALL.houseStands, k), gag: 'overRoof', phase: 'waiting', p: k };
  }
  if (run.tonight === 'none' && camX < WRONG.door + HOUSE.width) return { x: WRONG.door, gag: 'overRoof', phase: 'waiting', p: 0 };
  if (v) {
    const resultCm = v.cm;
    if (v.since === undefined) return { x: v.door, gag: v.gag, phase: 'approach', p: clamp((x - v.from) / (v.door - HOUSE.keyAhead - v.from)), keyCm: keyMetres(v, x) * 100 };
    if (v.since < HOUSE.turn) return { x: v.door, gag: v.gag, phase: 'turn', p: v.since / HOUSE.turn, resultCm };
    const p = (v.since - HOUSE.turn) / (HOUSE.gag - HOUSE.turn);
    return { x: v.door, gag: v.gag, phase: p < 1 ? 'tag' : 'done', p: Math.min(1, p), resultCm };
  }
  const { door, from } = run.street.at(x), left = door - x, last = from || FIRST.door;
  if (camX < last + HOUSE.width) return { x: last, gag: run.lastGag, phase: 'done', p: 1 }; // he has just come over it
  if (left > HOUSE.behindFrom) return undefined;
  if (left < HOUSE.behindTo) return { x: door, gag, phase: 'waiting', p: 0 };
  const p = (HOUSE.behindFrom - left) / (HOUSE.behindFrom - HOUSE.behindTo);
  return { x: lerp(camX - HOUSE.width - 1, camX + streetW + 1, p), gag, phase: 'behind', p };
}
