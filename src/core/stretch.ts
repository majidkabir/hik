// Builds the street from one front door to the next. Every thing is only put down after a way past it was found.
import type { ObstacleId, TrickId } from '../contract';
import type { Tonight } from '../content/tonight';
import type { Fetch } from '../content/wishes';
import { bestWindow, entryTime, exitTime, slackAt } from './gaps';
import { Pace, leanAt } from './pace';
import { airTime, ownEvery, walkSpeed, type Spot } from './physics';
import { between, pickOne, type Random } from './random';
import { sizeOf, worstOf } from './sizes';
import { type Space, type Thing, type Treat, type Zone } from './things';
import { planZones, poolFor, WORDS } from './tricks';
import { DRAWBRIDGE, MOLES, SWEEPER } from './tuning';
import { BAND, BAND_F, FOUNTAIN, SPRINGS } from './tuning';
import { BUCKET, FOG, SWING, THROWS } from './tuning';
import { steamBeat } from './far-e';
import { STEAM, DOG, LONG, LONG_ROOM, SPRINKLER, DRONE, FILM, ROOFS, AGAIN, GARAGE, BAGS, BALLOONS, BODY, BOO, BOOM, DUCKLINGS, FETCH, FIRST, FRESH, FRESH_IDS, GAP, GHOST, HOUSE, KINDER, LATER, LEAN, LID, NEW, PAIR_GAP, PHRASE, PHRASES, PROOF, RARE, ROW, RUNS, SCAFFOLD, SIZE, TRICK, UNDERPASS, WASHING_HOLE, WASHING_KERB, WATER, WISH, WRONG, type Pick, CROSSING, FLOWERS, MOWER, BLINDS, BLOCK_GAPS, NEWS } from './tuning';
import { slowsOf, windsOf } from './far-d';
import { calmsOf, neonBeat } from './far-i';
import { ARCADE, COLD, GUM, NEON, OWL } from './tuning';
import { beltOf, speedAt, type Belt } from './belts';
import { longOf, madeAt, oftener, paceAt } from './band-h';
import { meet, ownHicAt, past, spread, startFoothold, type Foothold, type Meeting } from './way';

export interface Stretch extends Spot {
  start: number;                    // where he lands
  things: Thing[]; treats: Treat[]; zones: Zone[];
  dejaVu?: { x: number; period: number };
  space?: Space;                    // kept clear
  belts?: Belt[];                   // band F: where the street has a pace of its own (belts.ts)
  hushed?: boolean;                 // there is a long silence behind the glass of water
  ways: Foothold[];                 // places to stand after the last thing, with the way there
}
export interface StretchOptions { firstRun: boolean; nextBoo: number; nextWater?: number; evening?: Tonight; trick?: TrickId; again?: boolean; later?: boolean; rows?: boolean; said?: string[]; stood?: ObstacleId[]; kinder?: ObstacleId[]; known?: readonly ObstacleId[]; clear?: number; horse?: boolean; fetch?: Fetch; hush?: boolean }
const LASTS: Partial<Record<ObstacleId, number>> = { owl: OWL.lasts + OWL.fills, cold: COLD.lasts + COLD.after, gum: GUM.lasts }; // seconds
type Work<T = void> = Generator<void, T>; // yields after every thing, so that it can be made a little at a time

/** Something to put down: a thing, a loaded pair, or a row of the same thing, front to front one throw apart. */
interface Block { ids: ObstacleId[]; gaps: number[]; beat?: number; row?: boolean; name?: string; kinder?: boolean }
const SPRINGED = SPRINGS.lasts * 1.05 + 2.4; // seconds of street that spring shoes want: to get there, and to be rid of them
const idsOf = (p: Pick): ObstacleId[] => p.split('+') as ObstacleId[];
/** Would the same thing come twice running? Only cones may. */
const follows = (last: Pick | '', p: Pick): boolean => last !== '' && (p !== 'cone' && idsOf(last).at(-1) === idsOf(p)[0] || idsOf(p).some(id => id in FRESH && idsOf(last).includes(id))); // nor two cats running
/** Version 1.4. Where a thing from further out may first stand: sooner for a save that has met it. */
export const freshFrom = (id: ObstacleId, known: readonly ObstacleId[] = []): number => { const { from } = FRESH[id]!; return known.includes(id) ? Math.max(NEW.never, from - NEW.sooner) : from; };
const shares = (a: Pick, b: Pick): boolean => idsOf(a).some(id => idsOf(b).includes(id));
const blockOf = (p: Pick): Block => ({ ids: idsOf(p), gaps: p in PAIR_GAP ? [PAIR_GAP[p]!] : BLOCK_GAPS[p] ?? [] });
const phraseOf = (name: string): Block => ({ ids: PHRASES[name]!.ids, gaps: PHRASES[name]!.gaps, beat: PHRASES[name]!.beat, name });

export function speedOn(zones: readonly Zone[]): (x: number) => number {
  return x => walkSpeed(x) * (1 + LEAN.part * leanAt(zones, x));
}

export function* buildStretch(spot: Spot, start: number, r: Random, o: StretchOptions): Work<Stretch> {
  const again = !!o.again && start === 0, head = again ? AGAIN.head : start > 0 && o.later && spot.from !== WRONG.door ? LATER.head : 0;
  const firstSlack = again ? AGAIN.slack : start > 0 ? 1 : undefined; // the first gap is short where he has been waiting: after a door, and in a second go
  if (o.evening?.id === 'none' && spot.door === WRONG.door) return { ...spot, start, things: [], treats: [], zones: [], ways: [startFoothold(0)] }; // he only walks up to a door
  const more = o.evening?.more, easy = !!o.later && (start === 0 || spot.from === WRONG.door);
  let horse = !!o.horse && spot.place === 4 && start > 0 && spot.door - start > RARE.horse.metres + 2 * GAP.beforeDoor; // it was a horse: it stands alone, and early
  const long = LONG.some(id => o.kinder?.includes(id) && start >= freshFrom(id, o.known)); // band D: where something so long is still to be met for the first time, nothing is drunk about this part of the street, so that there is room for it
  const zones = (easy || horse || long) && !o.trick ? [] : planZones(spot, start + walkSpeed(start) * (ownEvery(start) + GAP.giftRoom), r, o.trick ?? o.evening?.trick, o.later, more), scripted = o.firstRun && spot.night === 1 && spot.place <= 2;
  if (scripted && spot.place === 2) { zones[0] = { ids: ['oneEye'], from: FIRST.eye.from, to: FIRST.eye.to }; zones[1]!.from = FIRST.preben + FIRST.afterPreben; }
  const belts: Belt[] = [], walks = speedOn(zones), s: Stretch = { ...spot, start, things: [], treats: [], zones, belts, ways: [] };
  const pace = new Pace(start, x => speedAt(belts, x, walks(x))), ownFirst = (pace.belts = belts, ownHicAt(pace, 0, head)), end = spot.door - GAP.beforeDoor - (o.fetch?.last ? FETCH.last : 0);
  s.ways = [startFoothold(0, ownFirst)];
  let near: Meeting[] = [], back = start, leave = 0, apart = 0, last: Pick | '' = '', tail: ObstacleId | undefined, count = 0, rowed = !o.rows || spot.night > 1 || spot.place === 5;
  const v = (): number => walkSpeed(back) * paceAt(s.things, back); // band H: faster on roller skates
  const move = (zone: Zone, from: number, to: number): void => { pace.forget(Math.min(zone.from, from)); zone.from = from; zone.to = to; };

  const make = (id: ObstacleId, x: number, extra: Partial<Thing> = {}): Thing => ({
    ...sizeOf(id, spot, walkSpeed(x)), key: Math.round(spot.from) * 100 + ++count, id, x,
    asleep: id === 'bin' && spot.night > 1, startles: id === 'jogger' && spot.night > 1, ...(id === 'sprinkler' ? { beat: (count * 5 + Math.round(x)) % SPRINKLER.beats * (SPRINKLER.on + SPRINKLER.off) / SPRINKLER.beats } : {}),
    ...(id === 'crossing' ? { beat: (count * 5 + Math.round(x)) % CROSSING.beats * (CROSSING.green + CROSSING.red) / CROSSING.beats } : {}),
    ...(id === 'bucket' ? { beat: (count * 3 + Math.round(x)) % BUCKET.beats * BUCKET.every / BUCKET.beats } : {}),
    ...(id === 'steam' ? { beat: steamBeat(speedOn(zones)(x), (count + Math.round(x)) % STEAM.of < STEAM.on) } : {}),
    ...(id === 'garage' ? { beat: (count * 3 + Math.round(x)) % GARAGE.beats * GARAGE.every / GARAGE.beats } : {}),
    ...(id === 'mower' ? { beat: (count * 3 + Math.round(x)) % MOWER.beats * (MOWER.in + MOWER.out) / MOWER.beats } : {}), ...(id === 'fountain' ? { beat: (count * 5 + Math.round(x)) % FOUNTAIN.beats * FOUNTAIN.every * 3 / FOUNTAIN.beats } : {}), ...extra,
  });
  /** One block at x, dressed for the zone it stands in. The washing line always has its kerb. */
  function blockAt(b: Block, x: number, zone: Zone | undefined, extra: Partial<Thing> = {}, speed = walkSpeed(x)): Thing[] {
    const look = { ...extra }, out: Thing[] = [], row = b.ids[0] === 'band' ? BAND.rows[b.kinder ? 0 : Math.round(spot.from + s.things.length) % BAND.rows.length]! : undefined;
    if (zone?.ids.includes('oneEye')) look.ghost = r() < 0.5 ? -GHOST.apart : GHOST.apart;
    if (b.beat) {
      for (const id of b.ids) { out.push(make(id, x, { row: b.row, phrase: b.name })); x = pace.xAt(pace.timeAt(x) + b.beat); }
      return out;
    }
    if (b.name) look.phrase = b.name;
    if (b.kinder) look.kinder = true;
    for (const [i, id] of b.ids.entries()) {
      const word = zone?.ids.includes('words') && WORDS.includes(id), t = make(id, x, { ...look, word, ...(i > 0 && b.ids[0] === 'balloons' ? { w: BALLOONS.hole } : i > 0 && b.ids[0] === 'moles' ? { w: MOLES.hole } : {}), cats: (i > 0 && b.ids[0] === 'cat') || undefined, ...(id === 'paperboy' || id === 'marathon' ? { nth: i } : {}), ...(b.ids[0] === 'letterbox' && i > 0 ? (id === 'cone' ? { posted: true } : { gives: true }) : {}), ...(id === 'scooters' ? { kid: i as 0 | 1 | 2 } : {}), ...(look.kinder && b.ids.length > 1 && (!(id in FRESH) || (i > 0 && id === b.ids[0])) ? { kinder: undefined } : {}) }); // the second letterbox is the same new thing // what stands behind a cat is nothing new
      const mover = RUNS[id]; if (row) { t.who = row[i % 3]!; ({ w: t.w, hi: t.hi } = BAND[t.who]); } // band F: three of them, and each has a size of its own
      if (mover) t.x += mover.startsAt / (walkSpeed(x) + mover.speed) * mover.speed;
      if (id === 'scaffold') { out.push(t, make('kerb', x + SCAFFOLD.low, { level: 'low' }), make('bin', x + SCAFFOLD.up, { level: 'up' })); x += t.w; continue; } // a road each, with something of its own on it
      if (id === 'neon') t.beat = neonBeat(speedOn(zones)(x), look.kinder ? 0 : Math.round(x) % NEON.lands.length); // band I
      if (id === 'roofs') { out.push(t, ...ROOFS.lamps.map(at => make('lamp', x + at, { level: 'up', deck: ROOFS.roof })), ...ROOFS.low.map(([what, at]) => make(what, x + at, { level: 'low' }))); out.sort((p, q) => p.x - q.x); x += t.w; continue; } // band H: the same
      if (id === 'boom') t.beat = look.kinder || Math.round(x) % 2 ? BOOM.beats.down : BOOM.beats.up; // the first is down
      if (id === 'drawbridge') t.beat = DRAWBRIDGE.beats[look.kinder ? 0 : Math.round(x) % DRAWBRIDGE.beats.length]; // band G: the first is closing, and narrow when he is there
      if (id === 'wind') t.tail = !look.kinder && Math.round(x) % 2 === 0; // the first is against him
      if (id === 'beachball') t.tall = !look.kinder && Math.round(x) % 2 === 0; // the first is a low one
      out.push(t);
      if (id === 'drone' && !look.kinder) for (const part of DRONE.kerbs) out.push(make('kerb', x + part * t.w)); // band D: under its parcel, for whoever knows it
      if (id === 'film') for (const [what, at] of look.kinder ? FILM.first : FILM.then) out.push(make(what, x + at, what === 'undrawn' ? { w: SIZE.undrawn.w } : {})); // band H: what he has to get over, quietly
      if (id === 'fog') for (const [what, at] of look.kinder ? FOG.first : FOG.then) out.push(make(what, x + at, { misty: true })); // band D: what is in it
      if (id === 'washing') out.push(under(x, zone, { ...look, word }));
      x += t.w + (row && i < b.ids.length - 1 ? BAND.before[row[i + 1]!] + (row[i] === 'tuba' ? BAND.after : 0) : b.gaps[i] ?? 0) * speed;
    }
    return out;
  }
  /** What a washing line has under it: a kerb, and from the second night sometimes a hole instead. */
  function under(x: number, zone: Zone | undefined, look: Partial<Thing>): Thing {
    if (spot.night > 1 && !zone && r() < WASHING_HOLE.chance) return make('undrawn', x + WASHING_HOLE.at, { ...look, w: SIZE.undrawn.w });
    return make('kerb', x + WASHING_KERB, look);
  }
  /** Puts things down if there is a way past them. */
  function* put(list: Thing[]): Work<boolean> {
    let ways = s.ways, n = near;
    for (const t of list) if (t.id === 'bags') pace.loads.push([t.x - BODY.half, t.x + BAGS.far]); // and here he carries something
    for (const t of list) if (t.id === 'underpass') pace.tunnels.push(t.x); // band C: from here on a hiccup comes back
    const calms = pace.calms.length, gums = pace.gums.length; pace.calms.push(...calmsOf(list)); pace.gums.push(...list.filter(t => t.id === 'gum').map(t => t.x)); // band I: and here none of his own comes for a while
    const beds = list.some(t => t.id === 'flowers'), knocks = (things: Thing[]) => things.filter(t => t.id === 'flowers').map(t => ({ x: t.x + FLOWERS.at, back: FLOWERS.back }));
    const shoes = list.some(t => t.id === 'springs'), worn = (things: Thing[]): void => { pace.springs = things.filter(t => t.id === 'springs').map(t => ({ x: t.x })); }; if (shoes) worn([...s.things, ...list]); // band F: and where his shoes bounce
    if (beds) pace.setKnocks(knocks([...s.things, ...list])); // band B: where a flower bed throws him back, the pace has to know before anything behind it is timed
    const blows = list.some(t => t.id === 'blower' || t.id === 'wind'); if (blows) pace.winds = windsOf([...s.things, ...list]); // band C
    const climbs = list.some(t => t.id === 'stairs' || t.id === 'skates' || t.id === 'drum'); if (climbs) pace.setSlows(slowsOf([...s.things, ...list])); // and where there are stairs he is slower
    const laid = list.flatMap(t => beltOf(t) ?? []), lift = (): void => { if (laid.length) { belts.splice(belts.length - laid.length); pace.forget(laid[0]!.from); } }; // band F: and where the street is faster, or slower, too
    if (laid.length) { belts.push(...laid); pace.forget(laid[0]!.from); }
    for (const t of list) {
      n = [...n.slice(-3), meet(pace, t)];
      ways = spread(ways.flatMap(f => past(pace, n, f, PROOF.margin, !!t.phrase && !t.row && t !== list[0]))); // inside a sentence he may hold the next one while he flies
      yield;
      if (!ways.length) { pace.calms.length = calms; pace.gums.length = gums; if (beds) pace.setKnocks(knocks(s.things)); if (list.some(t => t.id === 'underpass')) pace.tunnels.pop(); if (list.some(t => t.id === 'bags')) pace.loads.pop(); if (blows) pace.winds = windsOf(s.things); if (climbs) pace.setSlows(slowsOf(s.things)); lift(); if (shoes) worn(s.things); return false; }
    }
    if (list.some(t => t.id === 'scaffold' || t.id === 'roofs') && !(['up', 'low'] as const).every(at => ways.some(f => f.road?.at === at))) return false; // band C: both roads, or none
    const set = list.find(t => t.id === 'film'); // band H: and once more from the mark, for whoever is sent back to it
    if (set) { const again = new Pace(set.x, speedOn(zones)); let two = [startFoothold(0)], m: Meeting[] = []; for (const t of list) { m = [...m.slice(-3), meet(again, t)]; two = spread(two.flatMap(f => past(again, m, f, PROOF.margin))); yield; } if (!two.length) return false; }
    s.ways = ways; near = n; s.things.push(...list);
    return true;
  }
  let sprung = -1, until = end; // band F: up to where he has spring shoes on; and how far the free street goes
  const width = (b: Block, speed = v()): number => (b.beat ? sizeOf(b.ids[0]!, spot).w + b.beat * speed * (b.ids.length - 1)
    : b.ids.reduce((w, id, i) => w + (i > 0 && b.ids[0] === 'balloons' ? BALLOONS.hole : i > 0 && b.ids[0] === 'moles' ? MOLES.hole : sizeOf(id, spot, speed).w), 0) + b.gaps.reduce((s, g) => s + g, 0) * speed);
  /** How a thing from further out stands the first time, here. */
  const firstOf = (id: ObstacleId): Pick => (spot.place === NEW.cones && FRESH[id]!.cones) || FRESH[id]!.first;
  const firstTime = (p: Pick): boolean => FRESH_IDS.some(id => o.kinder?.includes(id) && firstOf(id) === p);
  const single = (p: Pick): Block => ({ ...blockOf(p), kinder: !!o.kinder?.includes(p as ObstacleId) || firstTime(p) });
  /** What has come this far out with him. The first of each comes as `first` and nothing else; `then` waits until he knows it. */
  const fresh = (): Pick[] => {
    const here = FRESH_IDS.filter(id => back >= freshFrom(id, o.known)), unmet = here.filter(id => o.kinder?.includes(id)), old = here.filter(id => !unmet.includes(id)), turn = Math.floor(back * 7);
    const often = (id: ObstacleId): number => o.stood?.filter(q => q === id).length ?? 0, inTurn = old.map((_, i) => old[(turn + i) % old.length]!), shown = inTurn.sort((a, b) => often(a) - often(b)).slice(0, NEW.most); // version 1.5: of those that he knows, so many are on offer at a time: those that have stood least on this street, and among equals in turn, by where he is, so that those at the end of the list come as often as those at the beginning
    return here.filter(id => unmet.includes(id) || shown.includes(id)).flatMap(id => [...Array<Pick>(oftener(id)).fill(firstOf(id)), ...(unmet.includes(id) ? [] : FRESH[id]!.then ?? [])]).filter(p => !(p.startsWith('letterbox') && p.includes('cone')) || spot.place === NEW.cones); // band B: cones stand where the street is made of them
  };
  const below = (x = back): boolean => pace.tunnels.some(m => x > m - 1 && x < m + UNDERPASS.long + v()); // in there, or where an echo may still come
  /** Band I: what an owl or a cold corner does to him goes on for so many seconds. What stands there is what everybody knows, one thing at a time. */
  const quietly = (x = back): boolean => s.things.some(t => t.id in LASTS && x > t.x - 0.1 && x < t.x + LASTS[t.id]! * walkSpeed(t.x));
  /** Band I: in the arcade, where he walks on the ceiling; and on the strips of pavement that take him up and down, where nothing stands. */
  const vaulted = (x = back): boolean => s.things.some(t => t.id === 'arcade' && x > t.x - 1 && x < t.x + ARCADE.long);
  const ribboned = (a: number, b: number): boolean => s.things.some(t => t.id === 'arcade' && [t.x, t.x + ARCADE.long - ARCADE.ribbon].some(from => b > from - 0.3 && a < from + ARCADE.ribbon + 0.3));
  /** And where the two come out of him at once, and for a moment after, nothing stands: what is seen from up there is not seen in time. */
  const doubled = (a: number, b: number): boolean => s.things.some(t => { const over = t.id === 'cold' ? pace.xAt(pace.timeAt(t.x) + COLD.lasts) : 0; return over > 0 && b > over + COLD.free * walkSpeed(t.x) && a < over + COLD.after * walkSpeed(t.x); });
  const swept: number[] = [], chased = (x = back): boolean => swept.some(m => x > m - 1 && x < m + SWEEPER.long); // band G: a street sweeper is behind him here
  /** Band H: a piece of street with a law of its own, and what may stand in it. */
  const within = (x = back): ObstacleId[] | undefined => madeAt(s.things, x, v() * 0.6);
  const laden = (x = back): boolean => pace.loads.some(([a, b]) => x > a - 1 && x < b);
  /** Is there room for all of an underpass here, or for all of the way to her door? With nothing drunk in it. */
  const roomFor = (long: number, x: number): boolean => x + long + UNDERPASS.end < end && !zones.some(z => z.to > x - 1 && z.from < x + long + UNDERPASS.end);
  const enter = (id: ObstacleId): number => entryTime(id, worstOf(id, spot, v()), v(), tail);
  const room = (b: Block): number => v() * Math.max(apart, b.kinder ? KINDER.room : 0); // what stands alone, or whatever comes after it
  function leaveAfter(b: Block, x: number): void {
    const id = b.ids[b.ids.length - 1]!, speed = walkSpeed(x), size = worstOf(id, spot, speed);
    back = x + width(b, speed); tail = id; leave = b.row ? airTime(LID.plain) / 2 + airTime(LID.plain + size.hi) / 2 : exitTime(id, size, speed) + (b.name ? PHRASE.breath : 0) + (b.ids[0] === 'dog' && b.ids.length > 1 ? DOG.held : 0) + (b.ids[0] === 'swing' && b.ids.length > 1 ? SWING.lands : 0);
    apart = b.kinder ? KINDER.room : 0;
    if (id === 'springs') sprung = x + SPRINGS.lasts * speed * 1.05 + 1; if (back < sprung) leave += airTime(SPRINGS.high);
    for (const one of b.ids) if (one in FRESH) o.stood?.push(one);
    if (b.kinder) for (const one of b.ids) if ((b.ids.length === 1 || one in FRESH) && o.kinder!.includes(one)) o.kinder!.splice(o.kinder!.indexOf(one), 1); // the next one is like any other
  }
  /** Puts a block down at x or, if there is no way past it, a little further. */
  function* putFrom(b: Block, x: number, zone?: Zone, limit = end): Work<boolean> {
    for (let i = 0; i < (b.name ? PHRASE.tries : PROOF.tries) && x + width(b) + (b.ids[0] === 'springs' ? SPRINGS.lasts * 1.05 * v() + 1 : 0) <= limit; i++, x += PROOF.wider * v()) {
      if (longOf(b.ids[0]!) && !roomFor(longOf(b.ids[0]!), x)) return false; // band H
      if ((b.ids[0] === 'underpass' && !roomFor(UNDERPASS.long, x)) || (b.ids[0] === 'bags' && !roomFor(BAGS.far, x)) || (b.ids[0]! in LASTS && !roomFor(LASTS[b.ids[0]!]! * walkSpeed(x), x)) || (b.ids[0] === 'sweeper' && !roomFor(SWEEPER.long, x))) return false; // all of it, and nothing drunk in there
      if (doubled(x, x + width(b)) || ribboned(x, x + width(b))) continue;
      if (b.ids[0] === 'arcade' && !roomFor(ARCADE.long, x)) return false;
      if (!(yield* put(blockAt(b, x, zone)))) continue;
      leaveAfter(b, x); if (b.ids[0] === 'sweeper') swept.push(x);
      return true;
    }
    return false;
  }
  const gapTo = (entry: number): number => Math.max(tail === 'newspaper' ? v() * (NEWS.blind + NEWS.clear) : 0, v() * (leave + GAP.notice + entry) * Math.max(tail && (BLINDS.includes(tail) || THROWS.includes(tail)) ? 1 : 0, s.things.length === 1 && firstSlack || slackAt(back, (back - start) / (end - start)) * between(r, 1, 1 + GAP.spread) * (again && s.things.length === 2 ? AGAIN.then : 1))); // and whatever comes after what blinded him, he has seen again before it

  // A kerb just past his own first hic, as a present.
  function* gift(): Work {
    const x = pace.xAt(ownFirst + GAP.gift) + BODY.half;
    yield* putFrom(blockOf('kerb'), x); last = 'kerb';
    s.things[0]!.gift = true;
  }

  /** The same three things three times, but the last time one has been swapped. */
  function* dejaVu(zone: Zone): Work {
    const pool = offered(zone.ids), plain = pool.filter(p => blockOf(p).ids.length === 1 && p !== 'washing' && p !== 'jogger');
    const doubles = offered(zone.ids.filter(id => id !== 'catching')).filter(p => p === 'washing' || blockOf(p).ids.length > 1);
    const sets: [Pick, Pick, Pick][] = doubles.filter(d => !follows(last, d)).flatMap(d => plain.filter(a => !shares(d, a)).flatMap(a => plain.filter(b => b !== a && !shares(d, b)).map((b): [Pick, Pick, Pick] => [d, a, b])));
    const usable = zone.ids.includes('catching') ? sets.filter(q => q[1] === 'cone') : sets;
    for (let i = usable.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [usable[i], usable[j]] = [usable[j]!, usable[i]!]; }
    const speed = walkSpeed(zone.from + TRICK.repeatMiddle), secs = (f: typeof exitTime, id: ObstacleId): number => f(id, worstOf(id, spot), speed);
    for (const [d, a, b] of usable) {
      const two = blockOf(d), one = [blockOf(a), blockOf(b)] as const, first = two.ids[0]!, second = two.ids[two.ids.length - 1]!;
      const x = Math.max(back + v() * (leave + GAP.notice + enter(first)), zone.from + TRICK.clearBefore);
      const w1 = width(two, speed), w2 = Math.max(...one.map(o => width(o)));
      const g1 = speed * (secs(exitTime, second) + GAP.notice + Math.max(...one.map(o => secs(entryTime, o.ids[0]!))));
      const g2 = speed * (Math.max(...one.map(o => secs(exitTime, o.ids[0]!))) + GAP.notice + secs(entryTime, first));
      const n = TRICK.repeats, room = Math.min(end, x + TRICK.repeatLength) - x - n * (w1 + w2);
      const most = room / (n * g1 + (n - 1) * g2), wide = speed * PROOF.wider / Math.min(g1, g2);
      for (let k = Math.min(most, slackAt(x)); k <= most && k >= 1; k += wide) {
        const period = w1 + w2 + k * (g1 + g2), list: Thing[] = [];
        for (let i = 0; i < n; i++) {
          const at = x + i * period, swapped = i === n - 1;
          list.push(...blockAt(two, at, zone, {}, speed), ...blockAt(one[swapped ? 1 : 0], at + w1 + k * g1, zone, swapped ? { wet: true } : {}));
        }
        const final = x + n * period - k * g2 - w2;
        move(zone, x - TRICK.clearBefore, final + w2 + TRICK.clearBefore);
        for (const z of zones) if (z.from > zone.from && z.from < zone.to) move(z, zone.to, z.to + zone.to - z.from); // the next trick waits; it may be a slope
        if (!(yield* put(list))) continue;
        s.dejaVu = { x, period }; last = b;
        leaveAfter(one[1], final);
        return;
      }
    }
    pace.forget(zone.from); zones.splice(zones.indexOf(zone), 1); // no room for it here
  }

  type Due = { id: Treat['id'] | 'space' | 'fetch'; x: number };
  function treats(): Due[] {
    const late = zones.find(z => z.ids.includes('dejaVu')), list: Due[] = [];
    if (o.clear) list.push({ id: 'space', x: start + RARE.spaceFrom });
    if (o.evening?.water) for (let x = o.nextWater!; x < end - WATER.after; x += between(r, ...o.evening.water)) list.push({ id: 'water', x: Math.max(start + 5, x) });
    else if (start > WATER.from && !scripted) list.push({ id: 'water', x: start + (end - start) * between(r, WATER.between[0], late ? WATER.early : WATER.between[1]) });
    if (o.nextBoo < end && (!o.fetch || o.fetch.last)) list.push({ id: 'boo', x: Math.max(start + 5, o.nextBoo) }); // not where she wants something: without a hiccup he cannot reach it
    if (o.fetch && !o.fetch.last) list.push({ id: 'fetch', x: start + (end - start) * between(r, ...FETCH.between) });
    return list.sort((a, b) => a.x - b.x);
  }
  /** One of her things, in the clear like water. If there is no room before `limit`, the next stretch will have it. */
  function putFetch({ id, high, last }: Fetch, limit: number, notBefore = 0): boolean {
    const kind = high ? FETCH.high : FETCH.low, x = Math.max(notBefore, back + gapTo(kind.entry));
    if (x > limit) return true;
    if (!last && zones.some(z => x >= z.from - TRICK.clearBefore && x < z.to && z.ids[0] !== 'catching')) return false; // where the world is drunk he has enough to do
    s.treats.push({ key: Math.round(spot.from) * 100 + 80, id: 'water', fetch: id, x, y: kind.y });
    back = x; leave = kind.exit;
    return true;
  }
  /** Is it dealt with? If not, it may come a little further on. */
  function putTreat(t: Due): boolean {
    if (t.id === 'space') {
      const from = Math.max(start + RARE.spaceFrom, back + v() * (leave + GAP.notice)), to = from + o.clear! * v();
      if (to < end) { s.space = { from, to }; back = to; leave = GAP.notice; }
      return true;
    }
    if (t.id === 'fetch' && laden()) return false; // with both hands full? Later
    if (t.id === 'fetch') return putFetch(o.fetch!, end - WATER.after);
    const kind = t.id === 'boo' ? BOO : WATER, x = back + gapTo(kind.entry);
    const after = t.id === 'boo' ? (BOO.lasts + BOO.safe + BOO.clear) * v() : WATER.after;
    const zone = zones.find(z => x >= z.from && x < z.to);
    if (x + after > end) return true; // the next stretch will have it
    if (t.id === 'boo' && zone && zone.ids[0] !== 'catching') return false;
    s.treats.push({ key: Math.round(spot.from) * 100 + 90 + s.treats.length, id: t.id, x, y: kind.y });
    back = x; leave = kind.exit;
    if (o.hush && t.id === 'water' && !s.hushed && !zone) { s.hushed = true; leave = WISH.silence; }
    return true;
  }

  /** Free street, then a zone, then free street, and so on to the door. */
  function* fill(): Work {
    let clear = start; // of the trick before
    for (const zone of [...zones]) {
      if (zone.from > end - TRICK.least) { pace.forget(zone.from); zones.splice(zones.indexOf(zone), 1); continue; } // pushed on until there was no room left
      if (zone.to <= back) continue;
      const repeats = zone.ids.includes('dejaVu');
      yield* walkTo(zone.from - (repeats ? GAP.room : TRICK.clearBefore), clear);
      if (repeats) { yield* dejaVu(zone); clear = back; continue; }
      const late = Math.max(0, back + TRICK.clearBefore - zone.from), next = zones[zones.indexOf(zone) + 1];
      move(zone, zone.from + late, Math.min(zone.to + late, end, next ? next.from - GAP.room : end));
      yield* walkTo(zone.to, zone.from + TRICK.clearAfter, zone);
      clear = zone.to + TRICK.clearBefore;
    }
    const closing = hardest(); // the hardest thing the street can say here comes just before the door
    if (closing) {
      const needs = width(closing, walkSpeed(end)) + walkSpeed(end) * (GAP.notice + PHRASE.settle + entryTime(closing.ids[0]!, worstOf(closing.ids[0]!, spot), walkSpeed(end)));
      if (end - needs > Math.max(back, clear)) {
        yield* walkTo(end - needs, clear);
        if (!chased() && tail !== closing.ids[0] && !below() && !laden() && !within() /* he may have come to an underpass on the way there */ && !quietly() && !vaulted() && (yield* putFrom(closing, Math.max(clear, back + room(closing) + gapTo(enter(closing.ids[0]!)), end - width(closing, walkSpeed(end)) - GAP.last * v())))) { speak(closing); last = tail!; }
      }
    }
    yield* walkTo(end, clear);
    const p = pickOther([]), b = single(p); // one more, close behind, so that the way to the door is not empty
    if (yield* putFrom(b, Math.max(clear, back + room(b) + v() * (leave + GAP.notice + enter(b.ids[0]!)), end - width(b) - GAP.last * v()))) last = p;
  }
  function* walkTo(limit: number, notBefore: number, zone?: Zone): Work {
    upTo = limit;
    until = limit;
    for (;;) {
      const treat = due.findIndex(t => back >= t.x - GAP.room && (t.id === 'water' || !zone || zone.ids[0] === 'catching'));
      if (treat >= 0 && putTreat(due[treat]!)) { due.splice(treat, 1); continue; }
      const opens = zone?.ids.includes('catching') && back < zone.from;
      const p = opens ? 'cone' : choose(zone?.ids ?? []), b = typeof p !== 'string' ? p : p === 'row' ? rowOf() : single(p);
      const fits = yield* putFrom(b, Math.max(notBefore, back + room(b) + gapTo(enter(b.ids[0]!))), zone, limit);
      if (fits) last = typeof p !== 'string' || b.row ? tail! : p; else if (!b.row && !b.name) return;
    }
  }
  let upTo = end; // as far as this may be filled now
  /** Band D: is there room for something so long before then? */
  const longEnough = (p: Pick): boolean => !LONG.includes(idsOf(p)[0]!) || back + v() * LONG_ROOM + width(blockOf(p)) <= upTo;
  /** What the place is made of, as far as he can get past it where he is now. */
  function offered(ids: readonly TrickId[]): Pick[] {
    if (below()) return UNDERPASS.made.filter(id => !o.kinder?.includes(id));
    if (vaulted()) return ARCADE.made.filter(id => !o.kinder?.includes(id)); // band I
    if (quietly()) return (s.things.some(t => t.id === 'gum' && back > t.x - 0.1 && back < t.x + GUM.lasts * v()) ? GUM : OWL).made.filter(id => !o.kinder?.includes(id)); // band I
    if (chased()) return SWEEPER.made.filter(id => !o.kinder?.includes(id));
    const law = within(); if (law) return law.filter(id => !o.kinder?.includes(id));
    if (laden()) return BAGS.made.filter(id => !o.kinder?.includes(id) && (!(id in FRESH) || back >= freshFrom(id, o.known)));
    const slowest = v() * (ids.includes('lean') ? 1 - LEAN.part : 1), pool = [...poolFor(spot, ids, more), ...(ids.length || easy || scripted ? [] : fresh())].filter(p =>
      (!longOf(idsOf(p)[0]!) || roomFor(longOf(idsOf(p)[0]!), back + 5)) && (p !== 'underpass' || roomFor(UNDERPASS.long, back + 5)) && (p !== 'bags' || roomFor(BAGS.far, back + 5)) && (p !== 'arcade' || roomFor(ARCADE.long, back + 5)) && (!(p in LASTS) || roomFor(LASTS[p as ObstacleId]! * v(), back + 5)) && longEnough(p) && (p !== 'sweeper' || roomFor(SWEEPER.long, back + 5)) && (p !== 'hammock+ducks' || v() >= DUCKLINGS.from) && idsOf(p).every(id => bestWindow(id, worstOf(id, spot, v()), slowest) >= GAP.window && !(easy && LATER.notYet.includes(id) && !(id === 'washing' && o.evening?.id === 'laundry'))));
    if (back < sprung && !ids.length) { const few = pool.filter(p => SPRINGS.with.includes(p as ObstacleId)); return few.length ? few : ['kerb']; } // band F: every hop is two
    for (let i = pool.length; i--;) { const p = pool[i]!; if (BAND_F.includes(idsOf(p)[0]!) && until - back < width(blockOf(p)) + (p === 'springs' ? SPRINGED : 1.2) * v()) pool.splice(i, 1); } // band F: what is long is not thought of where there is no room for it, or the street would be empty there
    const plain = pool.filter(p => !(ids.length || p.includes('+')) || !idsOf(p).some(id => o.kinder?.includes(id)) || firstTime(p)); // what has to stand alone does not come with a trick, or with something else
    if (plain.length && (ids.length || new Set(plain).size > 1)) return plain;
    return easy && new Set(pool).size < 2 ? [...pool, ...LATER.instead] : pool;
  }
  function pickOther(ids: TrickId[]): Pick {
    const pool = offered(ids), other = pool.filter(p => !follows(last, p));
    const lately = other.filter(p => idsOf(p).some(id => id in FRESH)); if (NEW.chosen && lately.length && r() < NEW.chosen) return pickOne(r, lately); // version 1.12: twelve things make every street, and ninety have to share the rest
    return pickOne(r, other.length ? other : pool);
  }
  /** May the street say this here? */
  function sayable(name: string): boolean {
    if (below() || laden() || quietly() || vaulted() || chased() || within()) return false;
    const p = PHRASES[name]!, favourite = o.evening?.phrase === name;
    return !!o.later && !easy && back >= sprung && (p.places.includes(spot.place) || favourite) && !(p.late && back < (p.late === true ? PHRASE.late : p.late)) && !(p.firstNight && spot.night > 1) && !(p.fast && v() < DUCKLINGS.from)
      && p.ids.every(id => !(id in FRESH) || back >= freshFrom(id, o.known)) && p.ids[0] !== tail && !o.said?.slice(-PHRASE.apart).includes(name) && p.ids.every(id => !o.kinder?.includes(id) && bestWindow(id, worstOf(id, spot, v()), v()) >= GAP.window);
  }
  const speak = (b: Block): void => { o.said?.push(b.name!); };
  function hardest(): Block | undefined {
    const [name] = Object.keys(PHRASES).filter(sayable).sort((a, b) => PHRASES[b]!.hard - PHRASES[a]!.hard);
    return name === undefined ? undefined : phraseOf(name);
  }
  let introduced = 0; // first meetings running
  /** One thing, or a sentence. Once in a stretch it may be a row. */
  function choose(ids: TrickId[]): Pick | Block {
    if (ids.length) return pickOther(ids);
    const due = easy || scripted ? undefined : FRESH_IDS.find(id => o.kinder?.includes(id) && back >= freshFrom(id, o.known) && offered(ids).includes(firstOf(id))); // version 1.5: what he has come far enough to meet for the first time comes next, before anything else is thought of; but after so many of them running the street says a sentence, or there would be none left out there
    if (due && introduced < NEW.running && !follows(last, firstOf(due))) { introduced++; return firstOf(due); }
    const owed = introduced >= NEW.running; introduced = 0;
    if (horse && tail !== 'crossout' && offered(ids).includes('crossout')) { horse = false; return 'crossout'; }
    if (below() || laden() || quietly() || vaulted() || chased() || within()) return pickOther(ids);
    if (!rowed && back > ROW.from && back >= sprung && tail !== rowId && r() < (o.evening?.phrase === 'row' ? 1 : ROW.chance)) { rowed = true; return 'row'; }
    const favourite = o.evening?.phrase;
    if (favourite && favourite in PHRASES && !easy && back >= sprung && tail !== PHRASES[favourite]!.ids[0] && r() < PHRASE.favourite) return phraseOf(favourite);
    const list = Object.keys(PHRASES).filter(sayable);
    if (!list.length || (!owed && r() > PHRASE.chance)) return pickOther(ids);
    const times = (name: string): number => o.said?.filter(n => n === name).length ?? 0, least = Math.min(...list.map(times));
    const said = spot.night > 1 ? list.filter(n => times(n) === least) : list, { from, over, most } = PHRASE.harder; let name = pickOne(r, said);
    if (most && back > from) { const other = pickOne(r, said); if (r() < Math.min(most, (back - from) / over) && PHRASES[other]!.hard > PHRASES[name]!.hard) name = other; }
    const b = phraseOf(name); // version 1.5: after the first night, where there is less room for them, one that has been said least on this street
    speak(b);
    return b;
  }
  const rowId: ObstacleId = spot.place === 3 ? 'cone' : 'bin';
  const rowOf = (): Block => ({ ids: Array<ObstacleId>(rowId === 'cone' ? ROW.cones : Math.floor(between(r, ROW.bins[0], ROW.bins[1] + 1))).fill(rowId), gaps: [], beat: airTime(LID.plain), row: true, name: 'row' });

  function* firstEver(): Work {
    if (spot.place === 1) { for (const [id, x] of FIRST.things) yield* putFrom(blockOf(id), x); return; }
    yield* putFrom(blockOf('bikes'), back + FIRST.bikesAfterGift);
    for (const [id, x] of FIRST.eye.things) yield* putFrom(blockOf(id), x, zones[0]);
    yield* putFrom(blockOf('hammock'), FIRST.preben); last = 'hammock';
    yield* fill();
  }

  const due = treats();
  yield* gift();
  yield* scripted ? firstEver() : fill();
  if (o.fetch?.last) putFetch(o.fetch, spot.door - HOUSE.gate - 0.3, end + 1); // the last thing before the door
  return s;
}