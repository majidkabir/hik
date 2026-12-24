// Lids. "The thing that kills me also throws me" has to be the best thing there is to touch on this street.
// The nth lid in a chain is the nth step of a stair that has every step but the home note, so it climbs and never arrives. When it is too high
// to be nice any more, the octave below has come in underneath, and it goes on climbing for as long as he does.
// He plays the oom; when he hangs at the top of the bounce the street plays the pah. The longer the chain, the more of them there are.
import type { ObstacleId } from '../contract';
import { between, clamp, pick, rnd } from './dsp';
import type { Desk } from './desk';
import { recording } from './door';
import type { Inst } from './instruments';
import { MIX } from './mix';
import type { Name } from './sounds';
import type { Lid } from './tin';
import type { World } from './world';

/** The stair without its home note, in semitones: A B C D E F# if home is G. */
const STAIR = [2, 4, 5, 7, 9, 11];
/** What fits under each step: the bass, and three for the pah. No home note here either. */
const UNDER: Record<number, [number, number[]]> = { 2: [7, [5, 11, 14]], 4: [4, [7, 11, 14]], 5: [2, [5, 9, 14]], 7: [11, [2, 7, 11]], 9: [2, [5, 9, 14]], 11: [7, [5, 11, 14]] };
const step = (home: number, i: number): number => home + STAIR[((i % 6) + 6) % 6]! + 12 * Math.floor(i / 6);
const MADE_OF: Partial<Record<ObstacleId, [Lid, Name]>> = { bin: ['bin', 'lidBin'], barrier: ['plank', 'lidPlank'], cone: ['cone', 'lidCone'], hammock: ['bed', 'cloth'] };
export const slotFor = (lid: Lid, midi: number): [string, number] => { const base = Math.round(midi / 3) * 3; return [`lid:${lid}:${base}`, 2 ** ((midi - base) / 12)]; };

/** The notes of the nth lid: the stair itself, and from the fifth on the octaves that carry it on. [midi, dB] */
export function stairs(home: number, from: number, n: number): [number, number][] {
  const m = step(home, from + n - 1), out: [number, number][] = [];
  for (let k = m; k > 56; k -= 12) { const high = Math.max(0, k - 81), db = (k === m ? 0 : Math.min(0, Math.max(-21 + 3.2 * Math.max(0, n - 4), -16 + 1.8 * (m - 80))) - (k < 66 ? 5 : 0)) - high * high * 0.18; if (db > -20) out.push([k, db]); }
  return out;
}

export function createLids(desk: Desk, world: World) {
  let home = 67, from = 0, last = -1, at = -9, pah = 0;
  const note = (inst: Inst, m: number, t: number, len: number, db: number, pan = 0): void => { const [slot, rate] = recording(inst, m); desk.play(desk.get(slot), { t, db, rate, len, pan, tail: 0.09, to: desk.behind }); };

  return {
    /** Something with a lid is coming. */
    ready(id: ObstacleId): void { const l = MADE_OF[id]; if (!l) return; for (let m = 57; m <= 87; m += 3) desk.want(`lid:${l[0]}:${m}`); },
    /** What the street needs for the pah, once. */
    street(): void { for (const [i, a, z] of [['pizz', 39, 54], ['reed', 57, 72], ['choir', 57, 72], ['cello', 60, 72], ['horn', 60, 75], ['trumpet', 72, 84]] as const) for (let m = a; m <= z; m += 3) desk.want(`inst:${i}:${m}`); for (let m = 60; m <= 87; m += 3) desk.want(`lid:tick:${m}`); },
    get busy() { return desk.now - at < 1.1; },
    bounce(id: ObstacleId, n: number, power: number, height: number, street: boolean): void {
      const [lid, rattle] = MADE_OF[id] ?? MADE_OF.bin!, t = desk.now;
      if (n <= 1 || t - at > 3) { home = world.key; let s: number; do s = pick([0, 1, 3, 4]); while (s === last); from = last = s; }
      at = t; const mine = ++pah, i = from + n - 1, pan = clamp((n - 1) * 0.04, 0, 0.2), top = Math.sqrt(height / 12);
      for (const [m, db] of stairs(home, from, n)) { const [slot, rate] = slotFor(lid, m); desk.play(desk.get(slot), { db: MIX.lid + db + (lid === 'plank' ? 4 : 0) + 2 * power + Math.min(3.5, (n - 1) * 0.9), rate: rate * (1 + (rnd() - 0.5) * 0.004), pan }); }
      desk.hit(rattle, MIX.lid - 7 + 2 * rnd(), { pan, rate: between(0.94, 1.08) });
      if (n === 1) this.street();
      if (n < 2 || !street) return;
      world.hush(top * 2 + 0.7);
      const [low, chord] = UNDER[STAIR[((i % 6) + 6) % 6]!]!, swell = Math.min(3, (n - 2) * 0.6); let bass = home + low; while (bass > 51) bass -= 12;
      note('pizz', bass, t, 0.5, MIX.lid - 7);
      const close = chord.map((c) => { let m = home + c; while (m > 71) m -= 12; while (m < 58) m += 12; return m; });
      if (n >= 5) for (const m of close) note('choir', m, t + 0.02, top * 2 + 0.15, MIX.lid - 15 + swell, -0.4); // windows have been opened
      if (n >= 8) desk.play(desk.get(`bell:${[74, 78, 81, 84, 88, 95][(n - 8) % 6]}`), { db: MIX.lid - 9, t: t + 0.03, rate: 2 ** (((home - 67 + 6) % 12 - 6) / 12), pan: 0.3 });
      desk.soon(top, () => { // he hangs there. Only if he still does
        if (mine !== pah) return; const now = desk.now;
        if (n >= 3) close.forEach((m, k) => note('reed', m, now + k * 0.008, 0.2, MIX.lid - 12 + swell, 0.35 - k * 0.2)); else note('reed', close[1]!, now, 0.16, MIX.lid - 12, 0.3);
        if (n >= 4) note('cello', close[2]! + (n >= 7 ? 12 : 0), now, top + 0.15, MIX.lid - 9, -0.25);
        if (n >= 5) desk.hit('clap', MIX.lid - 11 + swell, { pan: -0.4 });
        if (n >= 6) for (const m of close.slice(1)) note('horn', m + 12, now, 0.22, MIX.lid - 13 + swell, 0.45);
        if (n >= 8) note('trumpet', step(home, i + 1) - (step(home, i + 1) > 84 ? 12 : 0), now, 0.17, MIX.lid - 9, 0.5); // already on the next stair
      });
    },
    /** Back on the pavement: a shoe, and the pencil goes up the same stairs again, quickly, and stops at the same one. */
    pavement(n: number): void {
      pah++; const gap = clamp(0.42 / n, 0.034, 0.085);
      for (let k = 0; k < Math.min(n, 24); k++) desk.soon(0.16 + k * gap, () => { let m = step(home, from + k); while (m > 87) m -= 12; const [slot, rate] = slotFor('tick', m); desk.play(desk.get(slot), { db: MIX.count + (k === n - 1 ? 3 : 0), rate, pan: 0.1 }); });
      if (n >= 3) desk.hit('strokelet', MIX.pencil - 2, { t: 0.2 + n * gap, rate: 0.95 + 0.1 * rnd() });
      if (n >= 5) desk.hit('claps', MIX.thing - 7 + Math.min(5, n - 5), { t: 0.45 + n * gap, pan: -0.5 });
    },
    over(): void { pah++; },
  };
}
