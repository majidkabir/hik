// The music is not ours. It comes out of somebody's window; he walks towards it, past it and away from it, and then it is quiet again.
// Eight neighbours, each with an instrument, two tunes and one fault. Everybody has had a turn before anybody has another.
import type { GameView } from '../contract';
import { NIGHT, PLACE_ENDS } from '../core/tuning';
import type { Desk } from './desk';
import { recording } from './door';
import { between, clamp, pick, rnd } from './dsp';
import { gain, MIX } from './mix';
import type { Inst, Name } from './sounds';
import { OURS } from './song';
import { read, TUNES, type Player } from './tunes';

/** [seconds, instrument or noise, midi (0 for a noise), seconds long, dB] */
type Note = [number, Inst | Name, number, number, number];
type Tune = [number | undefined, number][];
interface Score { notes: Note[]; length: number }
/** Where it comes from: how much of the top gets out, what is cut below, how far down the street it is. */
interface Window { cut: number; low: number; db: number }

const WHERE: Record<Player, Window> = {
  trumpet: { cut: 3600, low: 200, db: 0 }, radio: { cut: 2300, low: 620, db: -1 }, choir: { cut: 2600, low: 150, db: -2 }, accordion: { cut: 3400, low: 150, db: 0 },
  recorder: { cut: 5000, low: 300, db: -3 }, brass: { cut: 1150, low: 150, db: -5 }, piano: { cut: 2400, low: 150, db: -1 }, shower: { cut: 1900, low: 250, db: 0 },
};
/** Seconds to a beat when they are left alone. If his steps are nearly the same, they fall in with him. */
const BEAT: Record<Player, number> = { trumpet: 0.44, radio: 0.34, choir: 0.52, accordion: 0.31, recorder: 0.48, brass: 0.4, piano: 0.38, shower: 0.5 };
const KEYS: Record<Player, readonly number[]> = {
  trumpet: [65, 67, 63], radio: [68, 70, 65], choir: [67, 64, 69], accordion: [69, 71, 66], recorder: [77, 79, 74], brass: [63, 58, 60], piano: [60, 65, 62], shower: [57, 55, 59],
};
const play = (tune: Tune, key: number, each: (m: number, at: number, len: number, i: number) => void, from = 0): number => {
  let at = from; tune.forEach(([m, l], i) => { if (m !== undefined) each(key + m, at, l, i); at += l; }); return at;
};

/** Everybody practises until he is out of earshot. Beats in, beats out. */
const SCORES: Record<Player, (tune: Tune, key: number) => Score> = {
  // Always breaks on the same high note. Starts again. Gets past it, is so surprised that he plays the next one wrong.
  trumpet(tune, key) {
    const notes: Note[] = [], top = tune.reduce((b, [m], i) => ((m ?? -99) > (tune[b]![0] ?? -99) && i > 1 ? i : b), 2); let t = 0;
    for (let go = 0; go < 4; go++) {
      const until = go % 2 ? top + 2 : top + 1; let end = t;
      play(tune.slice(0, until), key, (m, at, len, i) => {
        const bad = !(go % 2) && i === top, wrong = go % 2 === 1 && i === top + 1;
        notes.push([at, bad ? 'crack' : 'trumpet', m + (wrong ? 1 : 0), bad ? 0.3 : len * 0.9, i === top ? 1 : 0]); end = at + len;
      }, t);
      t = end + between(2, 3.5);
    }
    return { notes, length: t };
  },
  // A small orchestra in a small box. Somebody leans on the dial, and it is the weather forecast, and it is the orchestra again.
  radio(tune, key) {
    const notes: Note[] = []; let t = 0;
    for (let go = 0; go < 3; go++) {
      const end = play(tune, key, (m, at, len, i) => notes.push([at + (i % 2 ? 0.07 : 0), 'clarinet', m, len * 0.75, 0]), t);
      for (let b = t; b < end; b += 2) { notes.push([b, 'bom', key - 12 + ((b - t) % 4 ? 7 : 0), 0.7, -5]); for (const k of [4, 7, 10]) notes.push([b + 1.12, 'piano', key + k - 12, 0.35, -9]); }
      t = end;
      if (go === 0) { notes.push([t, 'tape', 0, 1, -6], [t + 0.8, 'tele', 0, 4, 1], [t + 4.6, 'tape', 0, 1, -7]); t += 6; }
    }
    return { notes, length: t };
  },
  // Tap, tap. Three parts, of which one is quite sure of herself and a little high. Tap, tap, tap. From the beginning, please.
  choir(tune, key) {
    const notes: Note[] = []; let t = 0;
    for (let go = 0; go < 3; go++) {
      for (let k = 0; k < (go ? 3 : 2); k++) notes.push([t + k * 0.5, 'plank', 0, 0.2, -5]);
      t += go ? 2.6 : 2; const stop = go === 0 ? 5 : go === 1 ? 7 : 99; let end = t;
      play(tune.slice(0, stop), key, (m, at, len, i) => {
        notes.push([at, 'choir', m, len * 0.96, 0], [at + 0.02, 'choir', m - (i % 3 ? 5 : 4), len * 0.96, -4], [at, 'choir', m - 12, len * 0.96, -5]);
        if (i > 1) notes.push([at + 0.16, 'choir', m + 0.45, len * 0.9, -5]); end = at + len;
      }, t);
      t = end + 0.8;
    }
    return { notes, length: t };
  },
  // On a balcony, in three. One of the buttons stays down. He shakes it, and it lets go.
  accordion(tune, key) {
    const notes: Note[] = []; let t = 0, stuck = 0;
    for (let go = 0; go < 3; go++) {
      const end = play(tune, key, (m, at, len, i) => { notes.push([at, 'reed', m, len * 0.92, 0]); if (go === 0 && i === 7) stuck = m; if (len === 1 && i % 3 === 1) notes.push([at, 'reed', m + 2, 0.18, -2]); }, t);
      for (let b = t; b < end; b += 1) { const third = (b - t) % 3, home = Math.floor((b - t) / 3) % 2 ? 7 : 0; if (!third) notes.push([b, 'bom', key - 24 + home + (home ? 0 : 12), 0.9, -5]); else for (const k of home ? [7, 11] : [3, 7]) notes.push([b, 'reed', key - 12 + k, 0.35, -9]); }
      if (go === 0) { notes.push([end - 2, 'reed', stuck, 5.4, 0], [end + 1.2, 'creak', 0, 1, -8], [end + 2.4, 'knock', 0, 1, -5]); t = end + 4; } else t = end;
    }
    return { notes, length: t };
  },
  // Seven years old. It squeaks, and she blows harder.
  recorder(tune, key) {
    const notes: Note[] = []; let t = 0;
    for (let go = 0; go < 4; go++) {
      let late = 0;
      const end = play(tune, key, (m, at, len) => {
        late += between(-0.05, 0.12); const x = rnd();
        if (x < 0.14) notes.push([at + late, 'squeal', m, 0.3, -1], [at + late + 0.55, 'recorder', m, len * 0.6, 0]), late += 0.5;
        else if (x < 0.28) notes.push([at + late, 'recorder', m + pick([-2, 1, 2]), 0.4, 0], [at + late + 0.6, 'recorder', m, len * 0.85, 1]), late += 0.6;
        else notes.push([at + late, 'recorder', m, len * 0.88, 0]);
      }, t);
      notes.push([end + late, 'gasp', 0, 1, -4]); t = end + late + 1.3;
    }
    return { notes, length: t };
  },
  // Far away, and the drum is further away than the rest.
  brass(tune, key) {
    const notes: Note[] = []; let t = 0;
    for (let go = 0; go < 4; go++) {
      const end = play(tune, key, (m, at, len) => { notes.push([at, 'trumpet', m, len * 0.7, 0], [at + 0.03, 'horn', m - (m % 2 ? 4 : 3), len * 0.7, -4]); }, t);
      for (let b = t; b < end; b += 1) { const two = (b - t) % 2; notes.push([b, 'bom', key - 12 - (two ? 5 : 0), 0.6, -2], [b + 0.24, 'tomp', 0, 0.3, -6]); for (const k of [4, 7]) notes.push([b + 0.5, 'horn', key - 12 + k, 0.25, -8]); }
      t = end;
    }
    return { notes, length: t };
  },
  // An exercise, a semitone higher every time. One of the keys is only wood.
  piano(tune, key) {
    const notes: Note[] = [], dead = key + (tune[3]![0] ?? 0); let t = 0;
    for (let go = 0; go < 5; go++) {
      const end = play(tune, key + go, (m, at, len, i) => { if (m === dead) notes.push([at, 'knock', 0, 0.3, -7]); else notes.push([at, 'piano', m, len * 1.1, 0]); if (i % 4 === 0) notes.push([at, 'piano', m - 12, len * 2, -4]); }, t);
      notes.push([end, 'piano', key + go, 1.6, 0], [end, 'piano', key + go - 12, 1.6, -3]); t = end + 1.8;
    }
    return { notes, length: t };
  },
  // Enormous, among the tiles. He runs out of air, and of words.
  shower(tune, key) {
    const notes: Note[] = []; let t = 0;
    for (let go = 0; go < 3; go++) {
      let end = t;
      play(tune.slice(0, go === 0 ? 6 : 99), key, (m, at, len, i) => { notes.push([at, 'man', m + (i % 5 === 3 ? 0.4 : 0), len * 0.95, len > 2 ? 1 : -1]); end = at + len; }, t);
      if (go === 0) { notes.push([end + 0.4, 'cough', 0, 1, -4]); play(tune.slice(0, 3), key, (m, at, len) => { notes.push([at, 'hum', m + 12, len * 0.8, -8]); end = at + len; }, end + 1.6); }
      t = end + 1.2;
    }
    return { notes, length: t };
  },
};
const PLAYERS = Object.keys(TUNES) as Player[];
/** Our own song, for the thirteenth in a row: somebody has heard it somewhere, too. */
const ours = (): Tune => OURS.flatMap((p) => p.bars.slice(0, 3).flatMap((bar) => { const end = bar[bar.length - 1]!; return [...bar.map(([, m, l]): [number, number] => [m - 67, l]), ...(end[0] + end[2] < 3 ? [[undefined, 3 - end[0] - end[2]] as [undefined, number]] : [])]; }));

export const QUIET = [14, 25] as const, PASS = [9, 16] as const, SHORT = 8; // seconds
const HOUSE_NEAR = 17; // metres before a door where the house comes hopping
/** What each of them needs, so that it can be made in time. */
export const INSTRUMENTS: Record<Player, Inst[]> = {
  trumpet: ['trumpet', 'crack'], radio: ['clarinet', 'bom', 'piano'], choir: ['choir'], accordion: ['reed', 'bom'], recorder: ['recorder', 'squeal'], brass: ['trumpet', 'horn', 'bom'], piano: ['piano'], shower: ['man', 'hum'],
};

export function createWorld(desk: Desk) {
  let bag: Player[] = [], turn = 0, passed = 0, nextAt = -1, wasX = 0, planned: { who: Player; score: Score; beat: number; name: string } | undefined;
  let now: { who: Player; name: string; notes: Note[]; from: number; x: number; reach: number; until: number; bus: ReturnType<Desk['bus']>; wait: number } | undefined;

  function plan(stepTime: number): void {
    if (!bag.length) { const last = planned?.who; do { bag = [...PLAYERS]; for (let i = bag.length; i--;) { const j = Math.floor(rnd() * (i + 1)), a = bag[i]!; bag[i] = bag[j]!; bag[j] = a; } } while (bag[bag.length - 1] === last); turn++; }
    const special = passed > 0 && passed % 13 === 0, who = special ? pick(['trumpet', 'accordion', 'piano', 'recorder'] as const) : bag.pop()!;
    const tune = special ? ours() : read(TUNES[who][turn % 2]!), key = special ? (who === 'recorder' ? 79 : 67) : pick(KEYS[who]) + (rnd() < 0.5 ? 0 : 1), score = SCORES[who](tune, key);
    let beat = BEAT[who] * between(0.94, 1.08);
    for (const k of [1, 1.5, 2, 3]) if (Math.abs(stepTime * k / beat - 1) < 0.12) { beat = stepTime * k; break; }
    planned = { who, score, beat, name: `${who} ${special ? 'ours' : (turn % 2) + 1}` };
    // no more than what will be heard before he is out of earshot
    for (const [at, what, m] of score.notes) if (at * beat < PASS[1] + 3) { if (m) desk.want(recording(what as Inst, m)[0]); else desk.wantKit([what as Name], 2); }
  }

  function end(tau: number): void {
    if (!now) return;
    const n = now; now = undefined; n.bus.close(tau);
    desk.heard(`world:${n.name}`, n.from, desk.now - n.from); nextAt = desk.now + between(...QUIET);
  }

  return {
    get playing() { return !!now; },
    /** For the sound board: this one, now. */
    ask(who: Player, tune: number) { bag = [who]; turn = tune; plan(0.25); nextAt = 0.001; },
    stop(tau = 0.25) { end(tau); },
    /** Something else was heard. Give it some room. */
    rest(seconds: number) { nextAt = Math.max(nextAt, desk.now + seconds); },
    /** Sometimes they have heard him. They stop, and listen, and go on. */
    startle() { if (now && rnd() < 0.22) now.wait += between(1, 1.7); },
    frame(v: GameView, stepTime: number, allowed: boolean, lean: number): void {
      const t = desk.now, x = v.hik.x;
      // He fell, and is walking again somewhere else. The neighbour has not noticed: she is as far away as she was.
      if (now && Math.abs(x - wasX) > 3) now.x += x - wasX;
      wasX = x;
      if (nextAt < 0) nextAt = t + between(7, 12);
      if (!planned && nextAt - t < 6) plan(stepTime);
      if (!now) {
        if (!allowed) { nextAt = Math.max(nextAt, t + 1.5); return; }
        if (t < nextAt || !planned) return;
        // Nobody plays into the front door. Either there is time to walk past, or it can wait.
        const speed = Math.max(2.5, v.hik.speed), left = (PLACE_ENDS.find((e) => e > v.dist % NIGHT)! - (v.dist % NIGHT) - HOUSE_NEAR) / speed;
        if (left < SHORT) { nextAt = t + left + 9; return; }
        const { who, score, beat, name } = planned, w = WHERE[who], length = Math.min(left, between(...PASS)), reach = speed * length / 2; planned = undefined; passed++;
        now = { who, name, notes: score.notes.map(([at, i, m, l, db]): Note => [at * beat, i, m, l * beat, db]).sort((a, b) => a[0] - b[0]), from: t, x: x + reach, reach, until: t + 20, bus: desk.bus(w.cut, w.low, who === 'shower' ? 0.5 : who === 'brass' ? 0.4 : 0.12), wait: 0 };
      }
      const n = now, d = (n.x - x) / n.reach, near = Math.cos(clamp(d, -1, 1) * Math.PI / 2) ** 1.3;
      if (d < -1 || d > 1.6 || t > n.until || (!allowed && t - n.from > 0.2)) { end(allowed ? 0.4 : 0.3); return; }
      n.bus.place(gain(MIX.world + WHERE[n.who].db + 20) * Math.max(0.02, near), clamp(d * 0.85, -0.85, 0.85), WHERE[n.who].cut * (0.55 + 0.45 * near));
      while (n.notes.length && n.notes[0]![0] + n.from + n.wait < t + 0.12) {
        const [at, what, m, len, db] = n.notes.shift()!, when = Math.max(t, at + n.from + n.wait);
        const twice = v.tricks.includes('oneEye') && !v.hik.holding;
        if (m) {
          const [slot, rate] = recording(what as Inst, m + lean * 0.7), b = desk.get(slot);
          desk.play(b, { t: when, db: db - 20, rate, len: Math.max(0.08, len), band: true, away: true, to: n.bus.in });
          if (twice) desk.play(b, { t: when + 0.13, db: db - 24, rate: rate * 1.007, len: Math.max(0.08, len), band: true, away: true, to: n.bus.in });
        } else desk.play(desk.get(desk.version(what as Name)), { t: when, db: db - 20, band: true, away: true, to: n.bus.in });
      }
    },
  };
}
export type World = ReturnType<typeof createWorld>;
