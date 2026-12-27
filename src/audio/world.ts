// The music is not ours. It comes out of somebody's window; he walks towards it, past it and away from it, and then it is quiet again.
// Eight neighbours, each with an instrument, two tunes and one fault. Everybody has had a turn before anybody has another.
// The further he gets, the more of them know him: for every door he has reached one more window opens and joins in, and closes again behind him.
import type { GameView } from '../contract';
import { NIGHT, PLACE_ENDS } from '../core/tuning';
import type { Desk } from './desk';
import { recording } from './door';
import { between, clamp, pick, rnd } from './dsp';
import { HOMES } from './key';
import { LETS_GO, type Inst } from './instruments';
import { gain, MIX } from './mix';
import type { Mood } from './tonight';
import { FEEL, perform, type Played } from './scores';
import type { Name } from './sounds';
import { CHORDS, OURS } from './song';
import { fromTheMiddle, read, TUNES, type Player, type Tune } from './tunes';

/** Where it comes from: how much of the top gets out, what is cut below, how far down the street it is, and how bare the room is. */
interface Window { cut: number; low: number; db: number; bare: number }
const WHERE: Record<Player, Window> = {
  trumpet: { cut: 3200, low: 170, db: -1.5, bare: 0.3 }, radio: { cut: 2400, low: 480, db: -2, bare: 0.15 }, choir: { cut: 2800, low: 130, db: -8, bare: 0.5 }, accordion: { cut: 3400, low: 130, db: -4, bare: 0.12 },
  recorder: { cut: 4600, low: 280, db: -3, bare: 0.25 }, brass: { cut: 1250, low: 130, db: -8, bare: 0.55 }, piano: { cut: 2600, low: 90, db: -1.5, bare: 0.25 }, shower: { cut: 2300, low: 170, db: -7, bare: 0.75 },
};
const KEYS: Record<Player, readonly number[]> = {
  trumpet: [65, 63, 66], radio: [68, 70, 65], choir: [65, 63, 67], accordion: [69, 71, 66], recorder: [77, 79, 74], brass: [63, 58, 60], piano: [65, 63, 68], shower: [53, 51, 55],
};
/** Another key every time, but one in which nothing else on the street has to be out of tune with him (key.ts): the nearest of those to where his instrument lies. */
export function keyFor(who: Player, isMinor: boolean, shift = 0): number {
  const fits: number[] = [];
  for (let k = Math.min(...KEYS[who]) - 1 + shift; k <= Math.max(...KEYS[who]) + 2 + shift; k++) if (HOMES.includes((k + (isMinor ? 3 : 0)) % 12)) fits.push(k);
  return pick(fits);
}
const MOST_COMPANY = 5;
const PLAYERS = Object.keys(TUNES) as Player[];
/** Our own song, for the thirteenth in a row: somebody has heard it somewhere, too. */
const ours = (): Tune => {
  const t: Tune = { notes: [], chords: [], bars: [], beats: 3, length: 0 };
  for (const p of OURS) p.bars.forEach((bar, i) => { t.bars.push(t.length); for (const [at, m, len] of bar) t.notes.push({ at: t.length + at, m: m - 67, len }); t.chords.push({ at: t.length, len: 3, chord: CHORDS[p.chords[i]!].map((m) => (m - 67 + 120) % 12) }); t.length += 3; });
  return t;
};

/** How long it is quiet and how long somebody is heard, in seconds, by how many doors he has reached in this walk. A walk begins on today's quiet street.
 *  After the first door they stay longer and come sooner; from the third on they do not stop at all: the next window takes the tune up where it was (a relay). */
const STAYS = [[[34, 54], [7.5, 13]], [[14, 22], [12, 18]], [[4, 8], [16, 22]], [[0.2, 0.5], [16, 22]]] as const;
export const QUIET = STAYS[0][0], PASS = STAYS[0][1], SHORT = 7.5, RELAY = 3;
const stays = (doors: number): readonly [readonly [number, number], readonly [number, number]] => STAYS[Math.min(RELAY, doors)]!;
/** So many seconds of quiet, and so many of somebody, with this many doors behind him. */
const quietFor = (doors: number): number => between(stays(doors)[0][0], stays(doors)[0][1]), heardFor = (doors: number): number => between(stays(doors)[1][0], stays(doors)[1][1]);
/** The same tune not again within so many seconds. */
export const REST = 360;
const HOUSE_NEAR = 17; // metres before a door where the house comes hopping
const minor = (who: Player, n: number): boolean => TUNES[who][n]!.includes('i ');
/** The same home note as the one before him, as near to where his instrument lies as it can be. */
export const keyLike = (who: Player, isMinor: boolean, home: number, shift = 0): number => {
  const mid = (Math.min(...KEYS[who]) + Math.max(...KEYS[who])) / 2 + shift; let k = Math.round(mid);
  for (let d = 0; d < 12; d++) for (const c of [Math.round(mid) - d, Math.round(mid) + d]) if ((((c + (isMinor ? 3 : 0) - home) % 12) + 12) % 12 === 0) { k = c; d = 99; break; }
  return k;
};

/** Tunes from the end to the beginning. It does make a kind of sense. */
export const turnedRound = (t: Tune): Tune => ({ ...t, notes: t.notes.map((n) => ({ ...n, at: t.length - n.at - n.len })).reverse(), chords: t.chords.map((c) => ({ ...c, at: t.length - c.at - c.len })).reverse(), bars: [0, ...t.bars.slice(1).map((b) => t.length - b).reverse()] });

/** When he falls, they all go down the stair, one after another, and the tuba is last. Which notes: the stair from the top, in the key that was being played. No home note, no G. */
export function tumbling(home: number, many: number): { fall: number[]; tuba: number } {
  const h = 60 + (((home % 12) + 12) % 12), fall = [11, 9, 7, 5, 4, 2].map((s) => h + s).slice(0, many);
  return { fall, tuba: h + 2 - 24 + (h + 2 - 24 < 39 ? 12 : 0) };
}

export function createWorld(desk: Desk) {
  let mood: Mood = {};
  /** marks: when each bar of the first time through begins, in seconds. all: the same for all of it. since: when this tune began, if somebody else began it. */
  interface Plan { who: Player; /** Whose tune it is. Once he has reached a door they know each other's. */ owner: Player; notes: Played[]; marks: [number, number][]; all: [number, number][]; name: string; key: number; company: number; ours: boolean; n: number; tune: Tune; beat: number; since?: number }
  type Leg = Plan & { from: number; x: number; reach: number; until: number; bus: ReturnType<Desk['bus']>; others?: ReturnType<Desk['bus']>; wait: number; left: Played[]; heir?: Player; retry?: number };
  const part = new Map<Player, number>(); // where in his four half tunes each of them is
  const heardAt = new Map<string, number>(); // when each of the sixteen was last heard
  /** Not within six minutes: the bars budget. */
  const fresh = (owner: Player, n: number): boolean => desk.now - (heardAt.get(`${owner} ${n}`) ?? -1e9) > REST;
  /** The one of the sixteen that has not been heard for the longest time. */
  const oldest = (): [Player, number] => PLAYERS.flatMap((w) => [0, 1].map((k) => [w, k, (heardAt.get(`${w} ${k}`) ?? -1e9) + rnd()] as const)).sort((a, b) => a[2] - b[2]).map(([w, k]) => [w, k] as [Player, number])[0]!;
  let asked: number | undefined, bag: Player[] = [], tries = 0, passed = 0, nextAt = -1, ended = -99, wasX = 0, doors = 0, planned: Plan | undefined, hushed = 0, under = 0, was = 0, like: Leg | undefined;
  let beside = false; // band I: a street musician walks behind him, and is one of them
  let now: Leg | undefined, shut = -1; // shut: since when nobody may play (a door is near, he sleeps, he is cured)
  let again: Plan | undefined, cut: { leg: Leg; who: Player; bar: number; at: number } | undefined; // a band's tune that a door cut off, written out from the bar where it stopped: the next window goes on with it
  /** Writes that out, with everybody who has joined in by now. */
  const resume = (): void => { if (!cut) return; again = follow(cut.leg, cut.who, cut.bar); wants(again.notes, (again.all[0]?.[1] ?? 0) + 24); };

  const slotOf = (i: Inst, m: number, take?: 1): [string, number] => { const [s, r] = recording(i, m); return [(mood.back ? s.replace('inst', 'back') : s) + (take ? '#1' : ''), r]; };
  const company = (): number => Math.min(MOST_COMPANY, doors + (mood.guests ?? 0));
  /** Writes out what he will play, from a bar on. Only the first time through counts for a relay: nobody takes over a tune to begin it again. */
  function write(p: Plan, from = 0): void {
    const { notes, marks } = perform(p.who, p.tune, p.key, p.beat, p.company, mood, from), again = marks.findIndex(([bar], i) => i > 0 && bar <= marks[i - 1]![0]);
    p.notes = notes; p.all = marks; p.marks = again < 0 ? marks : marks.slice(0, again);
  }
  const wants = (notes: readonly Played[], seconds: number): void => { for (const n of notes) if (n.at < seconds) { if (n.m) desk.want(slotOf(n.what as Inst, n.m, n.take)[0]); else desk.wantKit([n.what as Name], 2); } };
  function order(p: Plan): void { // no more than what will be heard before he is out of earshot
    if (company() !== p.company) { p.company = company(); write(p); }
    wants(p.notes, stays(doors)[1][1] + 4);
    if (p.company >= 1) for (let m = 36; m <= 51; m += 3) { desk.want(`inst:bom:${m}`); if (p.company >= 2) desk.want(`inst:pizz:${m}`); } // the tuba that goes down the stair last, and the bass his feet play
  }
  /** Who is next: everybody has had a turn before anybody has another. */
  function draw(not?: Player): Player {
    if (!bag.length) { const last = not ?? planned?.who; do { bag = [...PLAYERS]; for (let i = bag.length; i--;) { const j = Math.floor(rnd() * (i + 1)), a = bag[i]!; bag[i] = bag[j]!; bag[j] = a; } } while (bag[bag.length - 1] === last); }
    const fits = bag.map((w, i) => ((!mood.who || mood.who.includes(w)) && w !== not ? i : -1)).filter((i) => i >= 0);
    return fits.length ? bag.splice(fits.at(-1)!, 1)[0]! : pick(mood.who ?? PLAYERS);
  }
  function plan(stepTime: number): void {
    const ref = doors >= RELAY ? now ?? like : undefined, special = passed > 0 && passed % 13 === 0 && !ref, who = special ? pick(['trumpet', 'accordion', 'piano', 'recorder'] as const) : draw();
    // His first tune, his second, and then each of them from the middle on: it is half an hour before anybody hears the same bars again.
    const at = ((part.get(who) ?? Math.floor(rnd() * 4)) + 1) % 4, free = asked === undefined && !special; let n = asked ?? at % 2, owner = who, middle = free && at > 1; if (!special) part.set(who, at); asked = undefined;
    // A band plays a tune once through, so it takes the one that has rested longest, whoever's it is. Before that, somebody whose own two are both worn borrows one: they know each other's.
    if (free && doors >= RELAY) { [owner, n] = oldest(); middle = false; }
    else if (free && !fresh(who, n)) { if (fresh(who, 1 - n)) n = 1 - n; else [owner, n] = oldest(); }
    let beat = FEEL[owner].beat * between(0.95, 1.06) * (mood.beat ?? 1);
    for (const k of [1, 1.5, 2, 3]) if (Math.abs(stepTime * k / beat - 1) < 0.1) { beat = stepTime * k; break; } // his steps are nearly the same anyway
    // In a relay the next tune is in the key and at the pace of the one before: it is one band by now.
    const home = ref && !ref.ours ? 60 + ((ref.key + (minor(ref.owner, ref.n) ? 3 : 0)) % 12) : ref ? 67 : undefined; if (ref) beat = ref.beat * (Math.abs(beat / ref.beat - 1) < 0.25 ? 1 : beat > ref.beat ? 1.5 : 2 / 3);
    planned = { who, owner, notes: [], marks: [], all: [], beat, n, ours: special, name: `${owner} ${special ? 'ours' : n + 1}${middle ? 'b' : ''}`, key: special ? (who === 'recorder' ? 79 : 67) : home !== undefined ? keyLike(who, minor(owner, n), home, mood.key ?? 0) : keyFor(who, minor(owner, n), mood.key ?? 0), company: -1, tune: ((t) => (mood.back ? turnedRound(t) : t))(special ? ours() : middle ? fromTheMiddle(read(TUNES[owner][n]!)) : read(TUNES[owner][n]!)) };
    order(planned);
  }

  function end(tau: number, handed = false): void {
    if (!now) return;
    const n = now; now = undefined; n.bus.close(tau); n.others?.close(tau * 0.7);
    desk.heard(`band:${n.company}`, n.from, desk.now - n.from); // for measuring: how many were playing, and for how long
    if (!n.ours) heardAt.set(`${n.owner} ${n.n}`, desk.now);
    desk.heard(`${n.since === undefined ? 'world' : 'more'}:${n.name}`, n.from, desk.now - n.from); // more: the same tune, taken up by the next window
    ended = desk.now; nextAt = desk.now + quietFor(doors); like = doors >= RELAY && !handed ? n : undefined;
  }
  /** One note of his, at `when`. */
  function sound(n: Leg, q: Played, when: number, v: GameView, lean: number, spin: number, d: number): void {
    const to = q.who ? n.others?.in : n.bus.in;
    // One after another they open their windows as he comes, and one after another they shut them. He who began is the last.
    if (!to || (q.who && (q.who > n.company || (doors < RELAY && (d > 0.85 - 0.11 * q.who || d < -0.92 + 0.11 * q.who))))) return;
    if (q.bass && n.company >= 2 && (v.hik.mode === 'walk' || v.hik.mode === 'visit')) return; // his feet are the bass now
    const twice = (mood.twice || v.tricks.includes('oneEye')) && !v.hik.holding, more = { band: true, away: true, to };
    if (q.m) {
      const [slot, rate] = slotOf(q.what as Inst, q.m + lean * 0.7 + 0.22 * spin + (rnd() - 0.5) * 0.07, q.take), b = desk.get(slot), tail = LETS_GO[q.what as Inst] ?? 0.03;
      desk.play(b, { t: when, db: q.db - 20, rate, len: Math.max(0.05, q.len), tail, ...(q.bend ? { bend: q.bend } : {}), ...(mood.back ? { from: Math.max(0, b.duration - q.len * rate - 0.01) } : {}), ...more });
      if (twice && !q.who) desk.play(b, { t: when + 0.13, db: q.db - 24, rate: rate * 1.007, len: Math.max(0.08, q.len), tail, ...more });
    } else desk.play(desk.get(desk.version(q.what as Name)), { t: when, db: q.db - 20, ...more });
  }
  function begin(p: Plan, t: number, x: number, speed: number, length: number, ahead = 1): Leg {
    const w = WHERE[p.who], reach = speed * length / 2; passed++; hushed = 0; if (!p.ours) heardAt.set(`${p.owner} ${p.n}`, t);
    return { ...p, left: [...p.notes], from: t, x: x + reach * ahead, reach, until: t + length + 9, bus: desk.bus(w.cut, w.low, w.bare), wait: 0, ...(p.company ? { others: desk.bus(3000, 90, 0.3) } : {}) };
  }
  /** The same tune from this bar on, by somebody else: the same home note where his instrument lies, the same pace, and everybody who has joined in since. */
  function follow(n: Leg, who: Player, bar: number): Plan {
    const p: Plan = { who, owner: n.owner, notes: [], marks: [], all: [], name: n.name, key: n.ours ? n.key : keyLike(who, false, n.key, mood.key ?? 0), company: company(), ours: n.ours, n: n.n, tune: n.tune, beat: n.beat, since: n.since ?? n.from }; write(p, bar);
    const t0 = p.all[0]?.[1] ?? 0; p.notes = p.notes.filter((q) => q.at >= t0 - 0.03);
    return p;
  }
  const tuned = (p: Plan, seconds: number): boolean => !p.notes.some((q) => q.m && q.at < seconds && !desk.ready(slotOf(q.what as Inst, q.m, q.take)[0]));
  /** The next window, getting ready while this one plays. */
  function heir(n: Leg): void { wants(n.notes, 30); n.heir = draw(n.who); wants(perform(n.heir, n.tune, n.ours ? n.key : keyLike(n.heir, false, n.key, mood.key ?? 0), n.beat, n.company, mood).notes, 40); } // his own first: what is asked for last is thrown away last
  /** The relay: he has walked past, and the next window takes the tune up at the next bar line, in the same key and at the same pace. False if it cannot. */
  function handOver(n: Leg, t: number, v: GameView, lean: number, spin: number, d: number): boolean {
    const pos = t - n.from - n.wait, mark = n.marks.find(([, at]) => at > pos + 0.15); if (!mark || mark[1] > pos + 4 || !n.heir) return false;
    const [bar, at] = mark, p = follow(n, n.heir, bar), t0 = p.all[0]?.[1] ?? 0;
    if (!tuned(p, t0 + 5)) { wants(p.notes, t0 + 12); return false; } // still tuning
    for (const q of n.left) if (q.at < at - 0.02) sound(n, q, Math.max(t, q.at + n.from + n.wait), v, lean, spin, d); // the one before plays up to the bar line
    const speed = Math.max(2.5, v.hik.speed), from = n.from + n.wait + at - t0; end(0.45, true);
    now = begin(p, from, v.hik.x, speed, heardFor(doors), 0.8); heir(now);
    return true;
  }

  return {
    get playing() { return !!now; },
    /** The home note of whoever is playing, as a major key, so that nobody on the street has to be out of tune with him. */
    get key() { return !now || now.ours ? 67 : 60 + ((now.key + (minor(now.owner, now.n) ? 3 : 0)) % 12); },
    /** How many have opened their windows for him in this walk. */
    get doors() { return doors; },
    /** For the sound board: this one, now, with so many others. */
    ask(who: Player, tune: number, company = 0) { bag = [who]; asked = tune; doors = company; desk.open(doors); plan(0.25); nextAt = 0.001; },
    stop(tau = 0.25) { end(tau); like = again = cut = undefined; },
    /** The sound card is another one: whoever was playing was playing on the old one. */
    forget() { now = undefined; like = again = cut = undefined; },
    /** Something else was heard. Give it some room. */
    rest(seconds: number) { nextAt = Math.max(nextAt, desk.now + (doors >= RELAY ? Math.min(seconds, 2.5) : seconds)); }, // a band does not wait long
    /** One door further. If it has been quiet for a while, that is what the street has been waiting for. */
    door() { doors++; desk.open(doors); if (planned) order(planned); resume(); // one more of them, also in what was cut off
      if (!now) nextAt = Math.min(nextAt, Math.max(ended + (doors > 1 ? 6 : 21), desk.now + (doors >= RELAY ? 0.6 : between(2.6, 4)))); },
    /** Another walk. Only the one who was playing anyway goes on. */
    alone() { doors = 0; like = again = cut = undefined; desk.open(0); if (!now) nextAt = Math.max(nextAt, desk.now + between(7, 12)); if (now) { now.company = 0; now.others?.close(0.3); delete now.others; delete now.heir; } if (planned) order(planned); },
    /** They have heard him. They stop, and listen, and go on. A band does not: it is busy. */
    startle(sure = false) { if (now && doors < RELAY && (sure || rnd() < 0.22)) hushed = Math.max(hushed, desk.now + between(1, 1.7) * (sure ? 1.6 : 1)); },
    /** He counts himself down, and has to hear it. They play on, a little further into the room. */
    under() { under = desk.now + 0.34; },
    /** Another evening: whoever was getting ready begins again. */
    tonight(m: Mood = {}) { mood = m; planned = undefined; end(0.2); like = again = cut = undefined; if (m.soon && desk.now - ended > 15) nextAt = desk.now + between(5, 8); }, // whatever is special about them is heard before he falls
    /** Somebody else has the word. */
    hush(seconds: number) { hushed = Math.max(hushed, desk.now + seconds); },
    /** His feet are the bass: from two who have joined in on, the bottom of it is left to him. The shoe plays what the chord stands on, the sock its fifth. */
    foot(shoe: boolean): void {
      const n = now, t = desk.now; if (!n || n.company < 2 || t < hushed) return;
      const pos = t - n.from - n.wait; let bar = n.all[0]?.[0] ?? 0; for (const [k, at] of n.all) if (at <= pos) bar = k; else break;
      const at = n.tune.bars[bar] ?? 0, c = n.tune.chords.find((q) => q.at <= at + 1e-6 && q.at + q.len > at + 1e-6); if (!c) return;
      let m = n.key + (shoe ? c.chord[0]! : c.chord.length > 3 ? c.chord[0]! + 7 : c.chord[2]!); while (m > 50) m -= 12; while (m < 38) m += 12;
      if (beside) desk.play(desk.get(desk.version(shoe ? 'tomp' : 'clatter')), { db: MIX.feetBass - (shoe ? 23 : 31), rate: shoe ? 0.8 : 1.5, len: shoe ? 0.14 : 0.05, tail: 0.04, band: true, away: true, to: n.others?.in ?? n.bus.in }); // the drum on his back, and the cymbals at his knees
      const [slot, rate] = slotOf('pizz', m); if (desk.ready(slot)) desk.play(desk.get(slot), { db: MIX.feetBass - 20, rate, len: 0.32, tail: 0.12, band: true, away: true, to: n.others?.in ?? n.bus.in });
    },
    /** He has fallen. If a band was with him, it goes down the stair after him: one after another, 55 ms apart, and the tuba last: all of it within 0.45 s. What is heard after that is the street itself (room.ts), which takes a second. Then it is quiet. */
    tumble(): boolean {
      const n = now; if (!n || n.company < 1) return false;
      const t = desk.now, home = this.key, who = [...new Set(n.notes.filter((q) => q.m && !q.bass && q.what !== 'pizz' && q.what !== 'bom').map((q) => q.what as Inst))].slice(0, 5), { fall, tuba } = tumbling(home, who.length);
      const level = MIX.world + WHERE[n.who].db + MIX.door * Math.min(MOST_COMPANY, doors) + 2;
      who.forEach((inst, i) => { for (const m of [fall[i]!, fall[i]! - 12]) { const [slot, rate] = slotOf(inst, m); if (desk.ready(slot)) { desk.play(desk.get(slot), { t: t + 0.02 + i * 0.055, db: level - 3 - i, rate, len: 0.08, tail: 0.025, band: true, away: true, pan: 0.5 - i * 0.2 }); break; } } });
      const [slot, rate] = slotOf('bom', tuba); desk.play(desk.get(slot), { t: t + 0.02 + who.length * 0.055, db: level - 1, rate, len: 0.13, tail: 0.03, band: true, away: true });
      end(0.03); like = again = cut = undefined; nextAt = Math.max(nextAt, t + 6); return true;
    },
    frame(v: GameView, stepTime: number, allowed: boolean, lean: number): void {
      const t = desk.now, x = v.hik.x, dt = t - was; was = t; beside = !v.hik.fall && v.obstacles.some((q) => q.busker?.on);
      if (!allowed && shut < 0) shut = t; else if (allowed && shut >= 0) { desk.heard('shut:', shut, t - shut); shut = -1; } // for measuring: the street belongs to the door for so long
      // He fell, and is walking again somewhere else. The neighbour has not noticed: she is as far away as she was.
      if (now && Math.abs(x - wasX) > 3) now.x += x - wasX;
      wasX = x;
      if (nextAt < 0) nextAt = t + between(7, 12);
      const speed = Math.max(2.5, v.hik.speed), door = v.doorAt ?? v.dist - (v.dist % NIGHT) + PLACE_ENDS.find((e) => e > v.dist % NIGHT)!, left = (door - v.dist - HOUSE_NEAR) / speed; // seconds until the next house comes hopping
      if (!planned && (nextAt - t < 8 || (doors >= RELAY && (!now || t - now.from > 3)))) plan(stepTime); // a band knows what comes next while it is still playing
      if (!now) {
        if (!allowed) { nextAt = Math.max(nextAt, t + 1.5); return; }
        if (again && (doors < RELAY || t - (cut?.at ?? 0) > 25)) again = cut = undefined; // that was long ago: something new
        const next = again ?? planned; if (t < nextAt || !next) return;
        if (!again && !next.ours && !fresh(next.owner, next.n)) { nextAt = t + 1; return; } // the bars budget: a band that has been through all sixteen waits until one of them has rested
        // Nobody plays into the front door. Either there is time to walk past, or it can wait.
        if (tries < 10 && !tuned(next, (again ? again.all[0]?.[1] ?? 0 : 0) + (again ? 5 : PASS[1] + 2))) { tries++; nextAt = t + 0.5; if (again) wants(again.notes, 24); else order(next); return; } // still looking for his slippers
        tries = 0; if (left < (doors >= RELAY ? 2.5 : SHORT)) { nextAt = t + Math.max(1, left) + (doors >= RELAY ? 2 : 8); return; } // a band plays up to the door
        if (again) { again = cut = undefined; now = begin(next, t - (next.all[0]?.[1] ?? 0) + 0.03, x, speed, heardFor(doors) + next.company * 0.6, 0.8); } // where it was
        else { planned = undefined; like = undefined; now = begin(next, t, x, speed, doors >= RELAY ? heardFor(doors) + next.company * 0.6 : Math.min(left, heardFor(doors) + next.company * 0.6), doors >= RELAY ? 0.8 : 1); } // a band's window is cut by the door, and the next one goes on
        if (doors >= RELAY) heir(now);
      }
      const n = now, spin = mood.spins ? Math.sin(6.283 * mood.spins * t) : 0, d = (n.x - x) / n.reach, close = Math.cos(clamp(d, -1, 1) * Math.PI / 2) ** 1.3, quiet = t < hushed ? 0.12 : t < under ? 0.3 : 1;
      const relay = doors >= RELAY && allowed, pos = t - n.from - n.wait, over = relay && !!n.marks.length && pos > n.marks.at(-1)![1] + n.tune.beats * n.beat * 1.2; // once through is enough when the next one is waiting
      if (relay && d < -0.55 && left > 6 && t > (n.retry ?? 0)) { if (handOver(n, t, v, lean, spin, d)) return; n.retry = t + 0.4; } // not every frame: writing out a tune takes a moment
      if (d < -1 || d > 1.6 || t > n.until || over || (!allowed && t - n.from > 0.2)) {
        // The door has the word, or he is past. A band remembers the bar, and the next window goes on from there.
        const k = doors >= RELAY && !over ? n.marks.findIndex(([, at]) => at > pos - 0.25) : -1;
        again = undefined; cut = k >= 0 && k <= n.marks.length - 4 ? { leg: n, who: n.heir ?? draw(n.who), bar: n.marks[k]![0], at: t } : undefined; resume();
        end(allowed ? 0.4 : 0.3); return;
      }
      if (t < hushed) n.wait += Math.min(dt, 0.1);
      // With a band he is in the middle of it: it does not come and go with one window any more.
      const level = gain(MIX.world + WHERE[n.who].db + 20 + 0.5 * n.company + MIX.door * Math.min(MOST_COMPANY, doors) + (relay ? MIX.band : 0) + (mood.db ?? 0) + (beside ? 2 : 0) + 3 * spin) * Math.max(0.02, relay ? 0.55 + 0.45 * close : close) * quiet;
      n.bus.place(level, clamp(d * 0.85 + 0.4 * spin, -0.85, 0.85), WHERE[n.who].cut * (mood.cut ?? 1) * 1.9 ** spin * (0.55 + 0.45 * close), quiet < 1); n.others?.place(level * gain(-2 - WHERE[n.who].db), clamp(d * 0.5 + 0.3, -0.7, 0.8), 1500 + 1900 * close, quiet < 1);
      while (n.left.length && n.left[0]!.at + n.from + n.wait < t + 0.12) { const q = n.left.shift()!; sound(n, q, Math.max(t, q.at + n.from + n.wait), v, lean, spin, d); }
    },
  };
}
export type World = ReturnType<typeof createWorld>;
