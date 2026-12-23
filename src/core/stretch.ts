// Builds the street from one front door to the next. Every thing is only put down after a way past it was found.
import type { ObstacleId, TrickId } from '../contract';
import { bestWindow, entryTime, exitTime, slackAt } from './gaps';
import { Pace, leanAt } from './pace';
import { airTime, ownEvery, walkSpeed, type Spot } from './physics';
import { between, pickOne, type Random } from './random';
import { sizeOf, worstOf } from './sizes';
import { type Thing, type Treat, type Zone } from './things';
import { planZones, poolFor, WORDS } from './tricks';
import { AGAIN, BODY, BOO, DUCKLINGS, FIRST, GAP, GHOST, JOGGER, LATER, LEAN, LID, PAIR_GAP, PROOF, ROW, SIZE, TRICK, WASHING_HOLE, WASHING_KERB, WATER, type Pick } from './tuning';
import { meet, ownHicAt, past, spread, startFoothold, type Foothold, type Meeting } from './way';

export interface Stretch extends Spot {
  start: number;                    // where he lands
  things: Thing[]; treats: Treat[]; zones: Zone[];
  dejaVu?: { x: number; period: number };
  ways: Foothold[];                 // places to stand after the last thing, with the way there
}
export interface StretchOptions { firstRun: boolean; nextBoo: number; trick?: TrickId; again?: boolean; later?: boolean; rows?: boolean }
type Work<T = void> = Generator<void, T>; // yields after every thing, so that it can be made a little at a time

/** Something to put down: a thing, a loaded pair, or a row of the same thing, front to front one throw apart. */
interface Block { ids: ObstacleId[]; pairGap: number; row?: boolean }
const idsOf = (p: Pick): ObstacleId[] => p.split('+') as ObstacleId[];
/** Would the same thing come twice running? Only cones may. */
const follows = (last: Pick | '', p: Pick): boolean => last !== '' && p !== 'cone' && idsOf(last).at(-1) === idsOf(p)[0];
const shares = (a: Pick, b: Pick): boolean => idsOf(a).some(id => idsOf(b).includes(id));
const blockOf = (p: Pick): Block => ({ ids: idsOf(p), pairGap: PAIR_GAP[p] ?? 0 });

export function speedOn(zones: readonly Zone[]): (x: number) => number {
  return x => walkSpeed(x) * (1 + LEAN.part * leanAt(zones, x));
}

export function* buildStretch(spot: Spot, start: number, r: Random, o: StretchOptions): Work<Stretch> {
  const again = !!o.again && start === 0, head = again ? AGAIN.head : 0;
  const firstSlack = again ? AGAIN.slack : start > 0 ? 1 : undefined; // the first gap is short where he has been waiting: after a door, and in a second go
  const easy = !!o.later && start === 0, zones = easy && !o.trick ? [] : planZones(spot, start + walkSpeed(start) * (ownEvery(start) + GAP.giftRoom), r, o.trick, o.later), scripted = o.firstRun && spot.night === 1 && spot.place <= 2;
  if (scripted && spot.place === 2) { zones[0] = { ids: ['oneEye'], from: FIRST.eye.from, to: FIRST.eye.to }; zones[1]!.from = FIRST.preben + FIRST.afterPreben; }
  const s: Stretch = { ...spot, start, things: [], treats: [], zones, ways: [] };
  const pace = new Pace(start, speedOn(zones)), ownFirst = ownHicAt(pace, 0, head), end = spot.door - GAP.beforeDoor;
  s.ways = [startFoothold(0, ownFirst)];
  let near: Meeting[] = [], back = start, leave = 0, last: Pick | '' = '', tail: ObstacleId | undefined, count = 0, rowed = !o.rows || spot.night > 1 || spot.place === 5;
  const v = (): number => walkSpeed(back);
  const move = (zone: Zone, from: number, to: number): void => { pace.forget(Math.min(zone.from, from)); zone.from = from; zone.to = to; };

  const make = (id: ObstacleId, x: number, extra: Partial<Thing> = {}): Thing => ({
    ...sizeOf(id, spot, walkSpeed(x)), key: Math.round(spot.from) * 100 + ++count, id, x,
    asleep: id === 'bin' && spot.night > 1, startles: id === 'jogger' && spot.night > 1, ...extra,
  });
  /** One block at x, dressed for the zone it stands in. The washing line always has its kerb. */
  function blockAt(b: Block, x: number, zone: Zone | undefined, extra: Partial<Thing> = {}, speed = walkSpeed(x)): Thing[] {
    const look = { ...extra }, out: Thing[] = [];
    if (zone?.ids.includes('oneEye')) look.ghost = r() < 0.5 ? -GHOST.apart : GHOST.apart;
    if (b.row) {
      for (const id of b.ids) { out.push(make(id, x, { row: true })); x = pace.xAt(pace.timeAt(x) + airTime(LID.plain)); }
      return out;
    }
    for (const id of b.ids) {
      const word = zone?.ids.includes('words') && WORDS.includes(id), t = make(id, x, { ...look, word });
      if (id === 'jogger') t.x += JOGGER.startsAt / (walkSpeed(x) + JOGGER.speed) * JOGGER.speed;
      out.push(t);
      if (id === 'washing') out.push(under(x, zone, { ...look, word }));
      x += t.w + b.pairGap * speed;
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
    for (const t of list) {
      n = [...n.slice(-3), meet(pace, t)];
      ways = spread(ways.flatMap(f => past(pace, n, f, PROOF.margin)));
      yield;
      if (!ways.length) return false;
    }
    s.ways = ways; near = n; s.things.push(...list);
    return true;
  }
  const width = (b: Block, speed = v()): number => (b.row ? sizeOf(b.ids[0]!, spot).w + airTime(LID.plain) * speed * (b.ids.length - 1)
    : b.ids.reduce((w, id) => w + sizeOf(id, spot, speed).w, 0) + b.pairGap * speed * (b.ids.length - 1));
  const enter = (id: ObstacleId): number => entryTime(id, worstOf(id, spot, v()), v(), tail);
  function leaveAfter(b: Block, x: number): void {
    const id = b.ids[b.ids.length - 1]!, speed = walkSpeed(x), size = worstOf(id, spot, speed);
    back = x + width(b, speed); tail = id; leave = b.row ? airTime(LID.plain) / 2 + airTime(LID.plain + size.hi) / 2 : exitTime(id, size, speed);
  }
  /** Puts a block down at x or, if there is no way past it, a little further. */
  function* putFrom(b: Block, x: number, zone?: Zone, limit = end): Work<boolean> {
    for (let i = 0; i < PROOF.tries && x + width(b) <= limit; i++, x += PROOF.wider * v()) {
      if (!(yield* put(blockAt(b, x, zone)))) continue;
      leaveAfter(b, x);
      return true;
    }
    return false;
  }
  const gapTo = (entry: number): number => v() * (leave + GAP.notice + entry) * (s.things.length === 1 && firstSlack || slackAt(back, (back - start) / (end - start)) * between(r, 1, 1 + GAP.spread) * (again && s.things.length === 2 ? AGAIN.then : 1));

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

  function treats(): { id: Treat['id']; x: number }[] {
    const late = zones.find(z => z.ids.includes('dejaVu')), list: { id: Treat['id']; x: number }[] = [];
    if (start > WATER.from && !scripted) list.push({ id: 'water', x: start + (end - start) * between(r, WATER.between[0], late ? WATER.early : WATER.between[1]) });
    if (o.nextBoo < end) list.push({ id: 'boo', x: Math.max(start + 5, o.nextBoo) });
    return list.sort((a, b) => a.x - b.x);
  }
  /** Is it dealt with? If not, it may come a little further on. */
  function putTreat(t: { id: Treat['id'] }): boolean {
    const kind = t.id === 'boo' ? BOO : WATER, x = back + gapTo(kind.entry);
    const after = t.id === 'boo' ? (BOO.lasts + BOO.safe + BOO.clear) * v() : WATER.after;
    const zone = zones.find(z => x >= z.from && x < z.to);
    if (x + after > end) return true; // the next stretch will have it
    if (t.id === 'boo' && zone && zone.ids[0] !== 'catching') return false;
    s.treats.push({ key: Math.round(spot.from) * 100 + 90 + s.treats.length, id: t.id, x, y: kind.y });
    back = x; leave = kind.exit;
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
    yield* walkTo(end, clear);
    const p = pickOther([]), b = blockOf(p); // one more, close behind, so that the way to the door is not empty
    if (yield* putFrom(b, Math.max(clear, back + v() * (leave + GAP.notice + enter(b.ids[0]!)) * slackAt(back)))) last = p;
  }
  function* walkTo(limit: number, notBefore: number, zone?: Zone): Work {
    for (;;) {
      const treat = due.findIndex(t => back >= t.x - GAP.room && (t.id === 'water' || !zone || zone.ids[0] === 'catching'));
      if (treat >= 0 && putTreat(due[treat]!)) { due.splice(treat, 1); continue; }
      const opens = zone?.ids.includes('catching') && back < zone.from;
      const p = opens ? 'cone' : choose(zone?.ids ?? []), b = p === 'row' ? rowOf() : blockOf(p);
      const fits = yield* putFrom(b, Math.max(notBefore, back + gapTo(enter(b.ids[0]!))), zone, limit);
      if (fits) last = b.row ? tail! : p; else if (!b.row) return;
    }
  }
  /** What the place is made of, as far as he can get past it where he is now. */
  function offered(ids: readonly TrickId[]): Pick[] {
    const slowest = v() * (ids.includes('lean') ? 1 - LEAN.part : 1), pool = poolFor(spot, ids).filter(p =>
      (p !== 'hammock+ducks' || v() >= DUCKLINGS.below) && idsOf(p).every(id => bestWindow(id, worstOf(id, spot, v()), slowest) >= GAP.window && !(easy && LATER.notYet.includes(id))));
    return easy && new Set(pool).size < 2 ? [...pool, ...LATER.instead] : pool;
  }
  function pickOther(ids: TrickId[]): Pick {
    const pool = offered(ids), other = pool.filter(p => !follows(last, p));
    return pickOne(r, other.length ? other : pool);
  }
  /** Mostly one thing. Once in a stretch it may be a row. */
  function choose(ids: TrickId[]): Pick {
    if (rowed || ids.length || back < ROW.from || last === rowId || r() > ROW.chance) return pickOther(ids);
    rowed = true;
    return 'row';
  }
  const rowId: ObstacleId = spot.place === 3 ? 'cone' : 'bin';
  const rowOf = (): Block => ({ ids: Array<ObstacleId>(rowId === 'cone' ? ROW.cones : Math.floor(between(r, ROW.bins[0], ROW.bins[1] + 1))).fill(rowId), pairGap: 0, row: true });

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
  return s;
}