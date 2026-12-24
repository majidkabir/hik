// The song. It is kept for the door and for a few rare moments, so that it stays worth hearing.
// At the door everybody plays the end of it together, a footstep to a beat, timed so that the note before the last falls on the doormat.
import { clamp } from './dsp';
import type { Inst } from './sounds';
import { CHORDS, ENDING, ENDING_CHORDS, ENDINGS, HELD, PHRASES, type Bar } from './song';

export interface Out { note(inst: Inst, midi: number, t: number, len: number, db: number, pan?: number): void }

export function createFinale(out: Out) {
  let next = 0, way = 0;
  const f = {
    stepTime: 0.25,                   // seconds per footstep, measured
    due: undefined as number | undefined, // when he will be at the lock
    holding: false,
    voices: 1,                        // 2 to 4: one door further, a few more who know how it goes
    /** Plays as far ahead as it must, if there is a door in sight. */
    run(now: number): void {
      if (f.due === undefined) { next = 0; return; }
      if (!next) way = (way + 1) % ENDINGS.length;
      if (!next || next < now - 0.3) next = now + 0.02;
      while (next < now + 0.09) { const d = clamp(f.stepTime, 0.2, 0.7), t = next; next += d; beat(t, d, f.due); }
    },
    /** The bit that Hik remembers. */
    hums(t: number): number {
      const d = clamp(f.stepTime, 0.2, 0.4);
      PHRASES.A.bars.slice(0, 2).forEach((bar, i) => { for (const [at, m, len] of bar) out.note('hik', m + (i ? 0.25 : -0.2), t + (i * 3 + at) * d + 0.03, len * d * 0.7, -30); });
      return 6 * d;
    },
    /** He is asleep, so the house can sing it through. It holds the note before the last, and then it lets him sleep. */
    lullaby(t: number): void {
      const d = 0.62;
      for (const [x, m, l] of [...ENDING.slice(2), [HELD, 66, 3.2]] as Bar) out.note('house', m, t + x * d, l * d * 0.96, -34);
      for (const [x, c] of ENDING_CHORDS.slice(1)) for (const m of CHORDS[c].slice(1)) out.note('reed', m, t + x * d, (x === HELD ? 3 : x === 6 ? 0.9 : 2.8) * d, -47);
    },
  };
  function beat(t: number, d: number, due: number): void {
    const k = HELD - Math.round((due - t) / d);
    next += clamp((due - t - (HELD - k) * d) * 0.4, -0.12 * d, 0.12 * d);
    if (k >= HELD || k === -1) return; // held: door.ts does the rest, by the centimetre. -1: the stair is missing here too
    let id = ENDING_CHORDS[0]![1];
    for (const [x, c] of ENDING_CHORDS) if (x <= k) id = c;
    const c = CHORDS[id];
    for (const [x, m, len] of ENDINGS[way]!) if (x === k) {
      out.note('house', m - 12, t, len * d * 0.95, -30, 0.25); if (f.voices > 2) out.note('hum', m, t, len * d * 0.9, -37, -0.3); if (f.voices > 3) { out.note('trumpet', m, t, len * d * 0.85, -38, 0.5); out.note('recorder', m + 12, t, len * d * 0.8, -44, -0.5); }
      if (!f.holding) out.note('hik', m, t + 0.03, len * d * 0.8, -34);
    }
    if (((k % 3) + 3) % 3 === 0) { out.note('bom', c[0]!, t, d * 1.3, -34); if (f.voices > 3) for (const m of c.slice(1)) out.note('choir', m, t, d * 2.9, -43, -0.4); } else if (f.voices > 2) for (const m of c.slice(1)) out.note('reed', m, t, d * 0.45, -42);
  }
  return f;
}
export type Finale = ReturnType<typeof createFinale>;
