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

export const QUIET = [34, 54] as const, PASS = [7.5, 13] as const, SHORT = 7.5; // seconds
const HOUSE_NEAR = 17; // metres before a door where the house comes hopping
const minor = (who: Player, n: number): boolean => TUNES[who][n]!.includes('i ');

/** Tunes from the end to the beginning. It does make a kind of sense. */
export const turnedRound = (t: Tune): Tune => ({ ...t, notes: t.notes.map((n) => ({ ...n, at: t.length - n.at - n.len })).reverse(), chords: t.chords.map((c) => ({ ...c, at: t.length - c.at - c.len })).reverse(), bars: [0, ...t.bars.slice(1).map((b) => t.length - b).reverse()] });

export function createWorld(desk: Desk) {
  let mood: Mood = {};
  interface Plan { who: Player; notes: Played[]; name: string; key: number; company: number; ours: boolean; n: number; tune: Tune; beat: number }
  const part = new Map<Player, number>(); // where in his four half tunes each of them is
  let asked: number | undefined, bag: Player[] = [], tries = 0, passed = 0, nextAt = -1, ended = -99, wasX = 0, doors = 0, planned: Plan | undefined, hushed = 0, under = 0, was = 0;
  let now: Plan & { from: number; x: number; reach: number; until: number; bus: ReturnType<Desk['bus']>; others?: ReturnType<Desk['bus']>; wait: number; left: Played[] } | undefined;

  const slotOf = (i: Inst, m: number, take?: 1): [string, number] => { const [s, r] = recording(i, m); return [(mood.back ? s.replace('inst', 'back') : s) + (take ? '#1' : ''), r]; };
  function order(p: Plan): void { // no more than what will be heard before he is out of earshot
    const company = Math.min(MOST_COMPANY, doors + (mood.guests ?? 0)); if (company !== p.company) { p.company = company; p.notes = perform(p.who, p.tune, p.key, p.beat, company, mood).notes; }
    for (const n of p.notes) if (n.at < PASS[1] + 4) { if (n.m) desk.want(slotOf(n.what as Inst, n.m, n.take)[0]); else desk.wantKit([n.what as Name], 2); }
  }
  function plan(stepTime: number): void {
    if (!bag.length) { const last = planned?.who; do { bag = [...PLAYERS]; for (let i = bag.length; i--;) { const j = Math.floor(rnd() * (i + 1)), a = bag[i]!; bag[i] = bag[j]!; bag[j] = a; } } while (bag[bag.length - 1] === last); }
    const special = passed > 0 && passed % 13 === 0, fits = bag.map((w, i) => (!mood.who || mood.who.includes(w) ? i : -1)).filter((i) => i >= 0), who = special ? pick(['trumpet', 'accordion', 'piano', 'recorder'] as const) : fits.length ? bag.splice(fits.at(-1)!, 1)[0]! : pick(mood.who!);
    // His first tune, his second, and then each of them from the middle on: it is half an hour before anybody hears the same bars again.
    const at = ((part.get(who) ?? Math.floor(rnd() * 4)) + 1) % 4, n = asked ?? at % 2, middle = asked === undefined && !special && at > 1; if (!special) part.set(who, at); asked = undefined;
    let beat = FEEL[who].beat * between(0.95, 1.06) * (mood.beat ?? 1);
    for (const k of [1, 1.5, 2, 3]) if (Math.abs(stepTime * k / beat - 1) < 0.1) { beat = stepTime * k; break; } // his steps are nearly the same anyway
    planned = { who, notes: [], beat, n, ours: special, name: `${who} ${special ? 'ours' : n + 1}${middle ? 'b' : ''}`, key: special ? (who === 'recorder' ? 79 : 67) : keyFor(who, minor(who, n), mood.key ?? 0), company: -1, tune: ((t) => (mood.back ? turnedRound(t) : t))(special ? ours() : middle ? fromTheMiddle(read(TUNES[who][n]!)) : read(TUNES[who][n]!)) };
    order(planned);
  }

  function end(tau: number): void {
    if (!now) return;
    const n = now; now = undefined; n.bus.close(tau); n.others?.close(tau * 0.7);
    desk.heard(`world:${n.name}`, n.from, desk.now - n.from); ended = desk.now; nextAt = desk.now + between(...QUIET);
  }

  return {
    get playing() { return !!now; },
    /** The home note of whoever is playing, as a major key, so that nobody on the street has to be out of tune with him. */
    get key() { return !now || now.ours ? 67 : 60 + ((now.key + (minor(now.who, now.n) ? 3 : 0)) % 12); },
    /** For the sound board: this one, now, with so many others. */
    ask(who: Player, tune: number, company = 0) { bag = [who]; asked = tune; doors = company; plan(0.25); nextAt = 0.001; },
    stop(tau = 0.25) { end(tau); },
    /** Something else was heard. Give it some room. */
    rest(seconds: number) { nextAt = Math.max(nextAt, desk.now + seconds); },
    /** One door further. If it has been quiet for a while, that is what the street has been waiting for. */
    door() { doors++; if (planned) order(planned); if (!now) nextAt = Math.min(nextAt, Math.max(ended + 21, desk.now + between(2.6, 4))); },
    /** Another walk. Only the one who was playing anyway goes on. */
    alone() { doors = 0; if (now) { now.company = 0; now.others?.close(0.3); delete now.others; } if (planned) order(planned); },
    /** They have heard him. They stop, and listen, and go on. */
    startle(sure = false) { if (now && (sure || rnd() < 0.22)) hushed = Math.max(hushed, desk.now + between(1, 1.7) * (sure ? 1.6 : 1)); },
    /** He counts himself down, and has to hear it. They play on, a little further into the room. */
    under() { under = desk.now + 0.34; },
    /** Another evening: whoever was getting ready begins again. */
    tonight(m: Mood = {}) { mood = m; planned = undefined; end(0.2); if (m.soon && desk.now - ended > 15) nextAt = desk.now + between(5, 8); }, // whatever is special about them is heard before he falls
    /** Somebody else has the word. */
    hush(seconds: number) { hushed = Math.max(hushed, desk.now + seconds); },
    frame(v: GameView, stepTime: number, allowed: boolean, lean: number): void {
      const t = desk.now, x = v.hik.x, dt = t - was; was = t;
      // He fell, and is walking again somewhere else. The neighbour has not noticed: she is as far away as she was.
      if (now && Math.abs(x - wasX) > 3) now.x += x - wasX;
      wasX = x;
      if (nextAt < 0) nextAt = t + between(7, 12);
      if (!planned && nextAt - t < 8) plan(stepTime);
      if (!now) {
        if (!allowed) { nextAt = Math.max(nextAt, t + 1.5); return; }
        if (t < nextAt || !planned) return;
        // Nobody plays into the front door. Either there is time to walk past, or it can wait.
        const speed = Math.max(2.5, v.hik.speed), door = v.doorAt ?? v.dist - (v.dist % NIGHT) + PLACE_ENDS.find((e) => e > v.dist % NIGHT)!, left = (door - v.dist - HOUSE_NEAR) / speed;
        if (tries < 10 && planned.notes.some((q) => q.m && q.at < PASS[1] + 2 && !desk.ready(slotOf(q.what as Inst, q.m, q.take)[0]))) { tries++; nextAt = t + 0.5; order(planned); return; } // still looking for his slippers
        tries = 0; if (left < SHORT) { nextAt = t + Math.max(1, left) + 8; return; }
        const p = planned, w = WHERE[p.who], length = Math.min(left, between(...PASS) + p.company * 0.6), reach = speed * length / 2; planned = undefined; passed++; hushed = 0;
        now = { ...p, left: [...p.notes], from: t, x: x + reach, reach, until: t + 21, bus: desk.bus(w.cut, w.low, w.bare), wait: 0, ...(p.company ? { others: desk.bus(3000, 90, 0.3) } : {}) };
      }
      const n = now, spin = mood.spins ? Math.sin(6.283 * mood.spins * t) : 0, d = (n.x - x) / n.reach, close = Math.cos(clamp(d, -1, 1) * Math.PI / 2) ** 1.3, quiet = t < hushed ? 0.12 : t < under ? 0.3 : 1;
      if (d < -1 || d > 1.6 || t > n.until || (!allowed && t - n.from > 0.2)) { end(allowed ? 0.4 : 0.3); return; }
      if (t < hushed) n.wait += Math.min(dt, 0.1);
      const level = gain(MIX.world + WHERE[n.who].db + 20 + 0.5 * n.company + (mood.db ?? 0) + 3 * spin) * Math.max(0.02, close) * quiet;
      n.bus.place(level, clamp(d * 0.85 + 0.4 * spin, -0.85, 0.85), WHERE[n.who].cut * (mood.cut ?? 1) * 1.9 ** spin * (0.55 + 0.45 * close), quiet < 1); n.others?.place(level * gain(-2 - WHERE[n.who].db), clamp(d * 0.5 + 0.3, -0.7, 0.8), 1500 + 1900 * close, quiet < 1);
      while (n.left.length && n.left[0]!.at + n.from + n.wait < t + 0.12) {
        const q = n.left.shift()!, when = Math.max(t, q.at + n.from + n.wait), to = q.who ? n.others?.in : n.bus.in;
        // One after another they open their windows as he comes, and one after another they shut them. He who began is the last.
        if (!to || (q.who && (q.who > n.company || d > 0.85 - 0.11 * q.who || d < -0.92 + 0.11 * q.who))) continue;
        const twice = (mood.twice || v.tricks.includes('oneEye')) && !v.hik.holding, more = { band: true, away: true, to };
        if (q.m) {
          const [slot, rate] = slotOf(q.what as Inst, q.m + lean * 0.7 + 0.22 * spin + (rnd() - 0.5) * 0.07, q.take), b = desk.get(slot), tail = LETS_GO[q.what as Inst] ?? 0.03;
          desk.play(b, { t: when, db: q.db - 20, rate, len: Math.max(0.05, q.len), tail, ...(q.bend ? { bend: q.bend } : {}), ...(mood.back ? { from: Math.max(0, b.duration - q.len * rate - 0.01) } : {}), ...more });
          if (twice && !q.who) desk.play(b, { t: when + 0.13, db: q.db - 24, rate: rate * 1.007, len: Math.max(0.08, q.len), tail, ...more });
        } else desk.play(desk.get(desk.version(q.what as Name)), { t: when, db: q.db - 20, ...more });
      }
    },
  };
}
export type World = ReturnType<typeof createWorld>;
