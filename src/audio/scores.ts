// How each neighbour gets through a tune, and what the others play when they join in.
// A tune is written in beats. Nobody here plays in beats: they lean on the good notes, slow down before a full stop, need air, and are a little late.
import { between, clamp, pick, rnd } from './dsp';
import { INST, type Inst } from './instruments';
import type { Name } from './sounds';
import type { Chord, Note, Player, Tune } from './tunes';

/** at and len in seconds; m is midi, 0 for a noise. who: 0 is the neighbour himself, 1 to 5 are the ones who join in. bend: semitones he slides up from. */
/** Two takes of every note of a tune, in turn: the same recording twice in a row is how one hears a machine. */
/** bass: the bottom of it. When his feet are the bass (world.ts), nobody else plays these. */
export interface Played { at: number; what: Inst | Name; m: number; len: number; db: number; who: number; bend?: number; take?: 1; bass?: 1 }
/** What this evening does to a tune. lead: who plays it instead. taps: something that keeps time, on every [1st, 2nd...] beat from a first one. slows: it is running down. exact: as it was printed. */
export interface Twist { exact?: boolean; lead?: Inst; taps?: readonly [what: Name, every: number, from: number, db: number]; slows?: number }
/** beat: seconds. swing: where the second half of a beat begins. sway: how much the time gives. loose: how far off the beat, in seconds. */
interface Feel { beat: number; swing: number; sway: number; loose: number }
export const FEEL: Record<Player, Feel> = {
  trumpet: { beat: 0.5, swing: 0.62, sway: 0.09, loose: 0.022 }, radio: { beat: 0.35, swing: 0.6, sway: 0.015, loose: 0.008 },
  choir: { beat: 0.56, swing: 0.5, sway: 0.09, loose: 0.02 }, accordion: { beat: 0.32, swing: 0.53, sway: 0.08, loose: 0.012 },
  recorder: { beat: 0.5, swing: 0.5, sway: 0.1, loose: 0.05 }, brass: { beat: 0.41, swing: 0.55, sway: 0.03, loose: 0.02 },
  piano: { beat: 0.46, swing: 0.56, sway: 0.15, loose: 0.016 }, shower: { beat: 0.55, swing: 0.55, sway: 0.16, loose: 0.03 },
};

/** The note of this chord step that lies nearest to where the hand already is. */
const near = (key: number, step: number, to: number): number => { const m = key + step; return m + 12 * Math.round((to - m) / 12); };
type Role = [part: 'bass' | 'comp' | 'line' | 'pad' | 'second' | 'above' | 'clap', what: Inst | Name, db: number, middle?: number];
/** Who opens a window, in this order: one more for every door he has reached. */
const COMPANY: Record<Player, Role[]> = {
  trumpet: [['bass', 'pizz', -4], ['comp', 'piano', -9], ['line', 'cello', -4], ['pad', 'choir', -9], ['second', 'clarinet', -5]],
  radio: [['line', 'cello', -4], ['above', 'recorder', -9], ['pad', 'choir', -9], ['second', 'trumpet', -7], ['clap', 'clap', -9]],
  choir: [['line', 'cello', -3], ['bass', 'pizz', -5], ['comp', 'piano', -10], ['above', 'recorder', -9], ['second', 'trumpet', -7]],
  accordion: [['line', 'cello', -4], ['second', 'clarinet', -5], ['clap', 'clap', -10], ['pad', 'choir', -9], ['above', 'recorder', -9]],
  recorder: [['comp', 'piano', -7], ['bass', 'pizz', -4], ['line', 'cello', -4], ['pad', 'choir', -8], ['second', 'clarinet', -6]],
  brass: [['above', 'recorder', -8], ['line', 'cello', -3], ['comp', 'reed', -9], ['pad', 'choir', -8], ['clap', 'clap', -9]],
  piano: [['line', 'cello', -3], ['second', 'clarinet', -6], ['bass', 'pizz', -5], ['pad', 'choir', -9], ['above', 'recorder', -10]],
  shower: [['bass', 'pizz', -4], ['comp', 'reed', -9], ['line', 'cello', -4], ['pad', 'choir', -8], ['second', 'trumpet', -7]],
};
/** What they bring themselves. */
const OWN: Partial<Record<Player, Role[]>> = {
  radio: [['bass', 'pizz', -4], ['comp', 'piano', -8]], accordion: [['bass', 'bom', -6], ['comp', 'reed', -10, 60]],
  brass: [['bass', 'bom', -3], ['comp', 'horn', -8, 57], ['second', 'horn', -4]], piano: [['bass', 'piano', -4], ['comp', 'piano', -9, 57]],
};

type Lead = (n: Note, when: number, len: number, i: number, db: number) => void;
function sheet(who: Player, tune: Tune, key: number, beat: number, company: number, { exact = false, lead: star, taps }: Twist = {}, skip = 0) {
  const f = exact ? { ...FEEL[who], sway: 0, loose: 0, swing: 0.5 } : FEEL[who], out: Played[] = [], waltz = tune.beats === 3;
  const mean = tune.notes.reduce((s, n) => s + n.m, 0) / tune.notes.length;
  const roles = [...(OWN[who] ?? []).map((r) => ({ r, by: 0 })), ...COMPANY[who].slice(0, company).map((r, i) => ({ r, by: i + 1 }))].map((x) => ({ ...x, hand: [] as number[], lag: 0 }));
  let leading = false, begun = false, low = false; const takes = new Map<string, number>(), marks: [bar: number, at: number][] = [];
  const s = {
    t: 0, out,
    note(what: Inst | Name, m: number, at: number, len: number, db: number, by = 0, bend = 0): void {
      let take = 0; if (leading && what in INST) { what = star ?? what; const k = `${what}${Math.round((key + m) / 3)}`; take = takes.get(k) ?? 0; takes.set(k, 1 - take); }
      out.push({ at: Math.max(0, at), what, m: what in INST ? key + m : 0, len, db, who: by, ...(bend ? { bend } : {}), ...(take ? { take: 1 as const } : {}), ...(low ? { bass: 1 as const } : {}) });
    },
    /** Bars a to b, from now on. Stops before note `until`. */
    play(a: number, b: number, lead: Lead, until = 1e9, roomy = true): void {
      // Somebody who takes a tune over from the window before begins at bar `skip`, the first time through.
      if (skip) { if (a === 0 && begun) skip = 0; else { begun = true; if (b <= skip) return; if (a < skip) a = skip; } }
      if (a >= tune.bars.length || b <= a) return; // in a band he may be playing somebody else's tune, and it may be shorter than his own
      const from = tune.bars[a]!, to = tune.bars[b] ?? tune.length, start = s.t, times: number[] = [0], G = 8; let wander = 0;
      for (let i = 0; i < (to - from) * G; i++) { // the time gives: a little at every second bar, more at every fourth, and forward again in between
        const p = (((from + i / G - tune.bars[1]! % tune.beats) / tune.beats) % 4 + 4) % 4, full = p > 3.4 ? (p - 3.4) / 0.6 : p > 1.6 && p < 2 ? (p - 1.6) / 0.9 : 0;
        wander += (rnd() - 0.5) * 0.3 - wander * 0.1; times.push(times[i]! + (beat / G) * (1 + f.sway * (1.5 * full - 0.35 * Math.sin(Math.min(1, p / 3) * Math.PI) + wander * 0.4 + (p < 0.12 ? 0.6 : 0))));
      }
      const time = (at: number): number => { // where a beat falls on the clock
        const whole = Math.floor(at + 1e-6), h = at - whole, w = whole + (h < 0.5 ? h * 2 * f.swing : f.swing + (h - 0.5) * 2 * (1 - f.swing)), x = clamp((w - from) * G, 0, times.length - 1), k = Math.min(times.length - 2, Math.floor(x));
        return start + times[k]! + (times[k + 1]! - times[k]!) * (x - k);
      };
      for (let k = a; k < b && k < tune.bars.length; k++) marks.push([k, time(tune.bars[k]!)]);
      let late = 0, end = to;
      tune.notes.forEach((n, i) => {
        if (n.at < from || n.at >= to) return; if (i >= until) { end = Math.min(end, n.at); return; }
        const arch = Math.sin((((n.at - from) / tune.beats / 4) % 1) * Math.PI), strong = n.at % tune.beats < 0.01 ? 1 : n.at % 1 ? -1 : 0;
        late += (between(-1, 1) - late) * 0.6; const on = time(n.at) + late * f.loose, off = time(n.at + n.len);
        leading = true; lead(n, on, Math.max(0.09, off - on), i, -2 + 2.5 * arch + strong + clamp((n.m - mean) * 0.25, -1.5, 2) + between(-0.6, 0.6)); leading = false;
      });
      if (taps && roomy) for (let b = from + taps[2]; b < end; b += taps[1]) s.note(taps[0], 0, time(b), 0.2, taps[3] + between(-1.5, 0.5));
      if (roomy) for (const x of roles) back(x, from, end, time);
      s.t = time(end) + 0.001;
    },
  };
  function back(x: (typeof roles)[number], from: number, to: number, time: (b: number) => number): void {
    const [part, what, db, middle] = x.r, by = x.by, first = from === 0 && by > 0;
    const put = (m: number, at: number, len: number, more = 0): void => {
      if (at < from - 1e-6 || at >= to - 1e-6) return; x.lag += (rnd() - x.lag) * 0.5; // whoever joins in listens first, and is a little behind
      s.note(what, m, time(at) + (by ? 0.012 : 0) + x.lag * f.loose * (by ? 1.6 : 1), Math.max(0.1, time(at + len) - time(at)), db + more + between(-0.8, 0.8) - (first && at < tune.beats ? 3 : 0), by);
    };
    const chords = tune.chords.filter((c) => c.at < to && c.at + c.len > from);
    if (part === 'second' || part === 'above') {
      for (const n of tune.notes) if (n.len >= 0.5 && (part === 'second' || n.len >= 1)) {
        if (part === 'above') { put(n.m + 12, n.at, n.len * 0.85); continue; }
        const c = tune.chords.find((q) => q.at <= n.at + 1e-6 && q.at + q.len > n.at + 1e-6)?.chord; if (c) put(under(c, n.m, 3), n.at, n.len * 0.85);
      }
      return;
    }
    chords.forEach((c, i) => {
      const next = chords[i + 1], beats = Math.round(c.len), again = i > 0 && chords[i - 1]!.chord === c.chord;
      if (part === 'bass') {
        low = true;
        const root = near(key, c.chord[0]!, what === 'bom' ? 45 : 43) - key, fifth = near(key, c.chord.length > 3 ? c.chord[0]! + 7 : c.chord[2]!, root + key - 4) - key;
        put(waltz && again ? fifth : root, c.at, waltz ? 1.4 : 1.7, 1);
        if (!waltz && beats >= 4) put(rnd() < 0.6 ? fifth : root, c.at + 2, 1.5);
        if (next && beats >= 3 && what === 'pizz' && rnd() < 0.55) { const goal = near(key, next.chord[0]!, 43) - key; put(goal + pick([-1, -2, 2]), c.at + beats - 1, 0.8, -2); } // a step before the next one
        low = false; return;
      }
      if (part === 'line') { // one long voice that moves as little as it can, and never starts on what the bass has
        const mid = middle ?? 58, was = x.hand[0] ?? mid, good = c.chord.slice(1), m = good.map((q) => near(key, q, (was * 2 + mid) / 3)).sort((p, q) => Math.abs(p - was) - Math.abs(q - was))[again ? 1 : 0] ?? was;
        x.hand = [m]; const to = next ? next.chord.slice(1).map((q) => near(key, q, m)).sort((p, q) => Math.abs(p - m) - Math.abs(q - m))[0]! : m, steps = Math.abs(to - m) > 2 && beats >= 3;
        put(m - key, c.at, steps ? beats - 1.05 : beats * 0.97); if (steps) put(Math.round((m + to) / 2) - key + (Math.abs(to - m) % 2 && rnd() < 0.5 ? 1 : 0), c.at + beats - 1, 0.95, -1);
        return;
      }
      if (part === 'clap') { for (let b = 1; b < beats; b += waltz ? 1 : 2) if (rnd() < 0.85) { x.lag = rnd(); put(0, c.at + b, 0.1, b > 1 && waltz ? -3 : 0); } return; }
      const mid = middle ?? (part === 'pad' ? 61 : 60), hand = x.hand.length ? x.hand : [mid - 5, mid, mid + 4], notes = c.chord.length > 3 ? c.chord.slice(1) : [...c.chord];
      x.hand = []; for (const q of notes) { const free = hand.filter((_, j) => j !== undefined), to = free[x.hand.length] ?? mid; let m = near(key, q, (to * 2 + mid) / 3); while (x.hand.includes(m)) m += 12; x.hand.push(m); }
      x.hand.sort((p, q) => p - q);
      if (part === 'pad') { for (const m of x.hand) put(m - key, c.at + (c.at === from ? 0 : 0.02), c.len * 0.97); return; }
      if (who === 'piano' && by === 0) { x.hand.forEach((m, j) => { put(m - key, c.at + (waltz ? 1 : 0.5) + j * (waltz ? 0.5 : 0.5), 1.6, -j); if (!waltz && beats >= 4) put(m - key, c.at + 2.5 + j * 0.5, 1.2, -j - 1); }); return; } // the left hand rolls
      for (let b = 1; b < beats; b += waltz ? 1 : 2) x.hand.forEach((m, j) => put(m - key, c.at + b + (rnd() < 0.12 && !waltz ? -0.5 : 0) + j * 0.012, waltz ? 0.5 : 0.6, b > 1 ? -1.5 : 0));
    });
  }
  /** The next note of the chord that is at least so far below. */
  const under = (c: Chord, m: number, least: number): number => { let best = -99; for (const q of c) { const k = q + 12 * Math.floor((m - least - q) / 12); if (k > best) best = k; } return best; };
  return { ...s, get t() { return s.t; }, set t(v) { s.t = v; }, under, key, marks };
}

/** Everybody plays until he is out of earshot. company: how many others have joined in. With two or more of them, things begin to go right. */
/** from: the bar at which he begins, the first time through. marks: when each bar begins, in seconds: [bar, at]. */
export function perform(who: Player, tune: Tune, key: number, beat: number, company: number, twist: Twist = {}, from = 0): { notes: Played[]; length: number; marks: [bar: number, at: number][] } {
  const s = sheet(who, tune, key, beat, company, twist, from), helped = company >= 2 || !!twist.exact || !!twist.lead, last = tune.bars.length, top = tune.notes.reduce((b, n, i) => (n.m > tune.notes[b]!.m ? i : b), 0);
  const barOf = (i: number): number => { let k = 0; while (k + 1 < last && tune.bars[k + 1]! <= tune.notes[i]!.at + 1e-6) k++; return k; };
  switch (who) {
    case 'trumpet': { // the high one breaks. He goes back a bar, gets it, and is so surprised that the next one is wrong
      const blow: Lead = (n, on, len, i, db) => { if (n.len >= 2) s.note('gasp', 0, on + len - 0.02, 0.2, -13); s.note('trumpet', n.m, on, len * 0.93 - (n.len >= 2 ? 0.12 : 0), db + (i === top ? 1 : 0), 0, n.len >= 1.5 && rnd() < 0.5 ? -0.7 : 0); }, bar = barOf(top);
      if (!helped) {
        s.play(0, bar + 1, blow, top); s.note('crack', tune.notes[top]!.m, s.t, 0.6, 0); s.t += between(2, 2.6); s.note('trumpet', tune.notes[top]!.m - 12, s.t, 0.22, -8); s.t += 0.7; // looks for it further down
        s.play(Math.max(0, bar - 1), last, (n, on, len, i, db) => { if (i !== top + 1) { blow(n, on, len, i, db); return; } s.note('trumpet', n.m + 1, on, 0.13, db); s.note('trumpet', n.m, on + 0.15, Math.max(0.12, len - 0.17), db + 1); });
      } else s.play(0, last, blow);
      s.t += 1.6; s.play(0, last, blow); break;
    }
    case 'radio': { // somebody leans on the dial, and it is the weather, and the orchestra has gone on without us
      const reed: Lead = (n, on, len, i, db) => { if (n.len >= 1 && rnd() < 0.35) { s.note('clarinet', n.m - 1, on - 0.03, 0.07, db - 3); on += 0.04; } s.note('clarinet', n.m, on, len * (n.len >= 1 ? 0.9 : 0.72), db); if (i % 7 === 6) s.note('gasp', 0, on + len * 0.9, 0.1, -17); };
      const half = last >> 1; // his own have eight bars; somebody else's may have more
      s.play(0, half, reed); if (!helped) { s.note('tape', 0, s.t - 0.1, 0.7, -8); s.note('tele', 0, s.t + 0.6, 3, 0); s.note('tape', 0, s.t + 3, 0.7, -9); s.t += 3.6; s.play(last - 2, last, reed); } else s.play(half, last, reed);
      s.play(0, last, reed); s.play(0, last, reed); break;
    }
    case 'choir': { // tap, tap. One of them is sure of herself, and a little high. Tap, tap, tap. From the third bar, please
      const sing: Lead = (n, on, len, i, db) => {
        const c = (tune.chords.find((q) => q.at <= n.at + 1e-6 && q.at + q.len > n.at + 1e-6) ?? tune.chords.filter((q) => q.at <= n.at + 1e-6).at(-1) ?? tune.chords[0]!).chord, alto = s.under(c, n.m, 3), tenor = s.under(c, alto, 3); let bass = c[0]! - 12; while (tenor - bass > 14) bass += 12; while (bass >= tenor) bass -= 12;
        [[n.m, 0], [alto, -4], [tenor, -4], [bass, -3]].forEach(([m, d], k) => s.note('choir', m!, on + k * 0.012 * rnd(), len * 0.97, db + d!)); if (!helped && i > 1) s.note('choir', n.m + 0.38, on + between(0.07, 0.16), len * 0.9, db - 5);
      }, tap = (n: number): void => { for (let k = 0; k < n; k++) s.note('plank', 0, s.t + k * 0.32, 0.2, -8 + k); s.t += n * 0.32 + 0.45; s.note('gasp', 0, s.t - 0.28, 0.2, -9); };
      tap(2); if (!helped) { s.play(0, 3, sing, 1e9, false); s.t -= 0.2; tap(3); } s.play(helped ? 0 : 2, last, sing); s.t += 0.9; s.play(0, last, sing); break;
    }
    case 'accordion': { // a button stays down. He plays on, stops, shakes it, and it lets go
      const press: Lead = (n, on, len, _i, db) => { if (n.at % 3 < 0.01 && rnd() < 0.4) { s.note('reed', n.m + 2, on - 0.02, 0.07, db - 2); on += 0.05; } s.note('reed', n.m, on, len * (n.len > 1 ? 0.96 : 0.8), db); };
      const half = last >> 1; // his own have sixteen bars; somebody else's may have fewer
      s.play(0, half, press); if (!helped) { const from = s.t, m = tune.notes.filter((n) => n.at < tune.bars[half]!).at(-1)!.m; s.play(half, half + 2, press); s.note('reed', m, from - 0.7, s.t - from + 0.6, -2); s.note('reed', m, s.t - 0.12, 1.75, -1); s.note('creak', 0, s.t + 0.5, 0.4, -8); s.note('creak', 0, s.t + 1.05, 0.4, -7); s.note('knock', 0, s.t + 1.62, 0.2, -4); s.t += 2.3; } else s.play(half, half + 2, press);
      s.play(half + 2, last, press); s.t += 0.15; s.play(0, last, press); break;
    }
    case 'recorder': { // she squeaks, and looks for the right one. Somebody shows her which it is, from the next room
      let owed = 0; const blow: Lead = (n, on, len, i, db) => {
        const x = helped ? 0.5 + rnd() : rnd(); on += owed; owed = Math.max(0, owed - 0.12);
        if (x < 0.09 && i) { s.note('squeal', n.m, on, 0.24, -3); s.note('recorder', n.m, on + 0.42, len * 0.8, db); owed += 0.4; }
        else if (x < 0.2 && n.len >= 1) { s.note('recorder', n.m + pick([-2, 1, 2]), on, 0.24, db); s.note('piano', n.m, on + 0.4, 0.8, -8); s.note('recorder', n.m, on + 0.85, Math.max(0.3, len * 0.8), db + 1); owed += 0.75; }
        else s.note('recorder', n.m, on, len * (n.len >= 2 ? 0.8 : 0.9), db);
        if (n.len >= 2) s.note('gasp', 0, on + len * 0.86, 0.2, -10);
      };
      s.play(0, 4, blow); s.t += owed; owed = 0; s.play(4, last, blow); s.t += 1 + owed; owed = 0; s.play(0, last, blow); break;
    }
    case 'brass': { // the drum is further away than the rest
      const blow: Lead = (n, on, len, _i, db) => s.note('trumpet', n.m, on, len * 0.78, db);
      for (let go = 0; go < 3; go++) { const from = s.t; s.play(0, last, blow); for (let b = 0; b * beat < s.t - from; b += tune.beats === 3 ? 3 : 2) s.note('tomp', 0, from + b * beat * 1.004 + 0.21, 0.3, -7); }
      break;
    }
    case 'piano': { // one key is only wood. After the phrase he tries it, with the ones on either side
      const often = new Map<number, number>(); for (const n of tune.notes) often.set(n.m, (often.get(n.m) ?? 0) + 1);
      const dead = helped ? 99 : [...often].filter(([m, n]) => n >= 2 && m !== tune.notes[top]!.m).sort((a, b) => a[1] - b[1])[0]?.[0] ?? 99;
      const press: Lead = (n, on, len, _i, db) => { if (n.m === dead) s.note('knock', 0, on, 0.2, -6); else { if (n.len >= 2 && rnd() < 0.3) s.note('piano', n.m + 2, on - 0.07, 0.08, db - 4); s.note('piano', n.m, on, len * 1.15, db + 1); } };
      s.play(0, 4, press); if (dead < 99) { s.t += 0.35; for (const [m, at] of [[-1, 0], [0, 0.3], [1, 0.6], [0, 1.15], [0, 1.38]] as const) { if (m) s.note('piano', dead + m, s.t + at, 0.3, -5); else s.note('knock', 0, s.t + at, 0.2, at > 1.2 ? -3 : -6); } s.t += 2.1; }
      s.play(4, last, press); s.t += 0.5; s.play(0, last, press); break;
    }
    case 'shower': { // he runs out of air, and then of words, and comes back as if nothing had happened
      const roar: Lead = (n, on, len, _i, db) => s.note('man', n.m, on, len * (n.len >= 3 ? 0.86 : 0.97), db + (n.len >= 2 ? 1 : -1), 0, n.len >= 1.5 ? -1.2 : 0), mm: Lead = (n, on, len, _i, db) => s.note('hum', n.m + 12, on, len * 0.8, db - 6), half = tune.bars.length > 8 ? 5 : 4;
      s.play(0, half, roar); if (!helped) { s.note('gasp', 0, s.t, 0.3, -4); s.note('cough', 0, s.t + 0.45, 0.5, -5); s.t += 1.2; s.play(half, half + 2, mm); } else s.play(half, half + 2, roar);
      s.play(half + 2, last, roar); s.note('gasp', 0, s.t, 0.3, -5); s.t += 0.9; s.play(0, last, roar);
      for (let t = 0; t < 19; t += 1.5) s.note('spray', 0, t, 2, -15); break;
    }
  }
  if (twist.slows) { const k = twist.slows; for (const n of s.out) { n.len *= 1 + 2 * k * n.at; n.at += k * n.at * n.at; } for (const m of s.marks) m[1] += k * m[1] * m[1]; } // the spring is nearly out
  return { notes: s.out.sort((a, b) => a.at - b.at), length: s.t, marks: s.marks };
}
