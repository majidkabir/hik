// A street to stand in: what a hiccup does between two rows of houses at night, written down as the clap nobody clapped.
// First the house fronts, each ear its own; then the length of the street, different in each ear. bake.ts makes it in the worker
// (no file), desk.ts sends things into it. A phone has one small loudspeaker: there the two ears add up to a softer, shorter room.
import { rnd } from './dsp';

/** [after so many ms, how loud, which ear]. The fronts across the street, the gap between two houses, the gable on the corner,
 *  and the wall at the end of the street, once and again: those two were the whole echo before (127 and 291 ms). */
const FRONTS: readonly (readonly [number, number, 0 | 1])[] = [[23, 0.62, 0], [31, 0.56, 1], [58, 0.4, 1], [71, 0.36, 0], [127, 0.5, 0], [143, 0.26, 1], [291, 0.26, 1], [305, 0.14, 0]];
export const ROOM = { seconds: 1.5, falls: 1.4, low: 400, high: 3500, dark: 1300, alike: 0.4 }; // falls: 60 dB in so many seconds. Nothing under `low`; `high` at first, `dark` at the end. alike: how much of the street is the same in both ears

/** Two channels, the left one and then the right one in the same array. Each has as much in it as one loud sample, so what goes in comes out as loud as it went. */
export function room(sr: number): Float32Array {
  const n = Math.floor(ROOM.seconds * sr), out = new Float32Array(2 * n), fall = Math.log(1000) / (ROOM.falls * sr), lo = Math.exp((-2 * Math.PI * ROOM.low) / sr);
  // Two ears that had nothing in common would be widest, and a phone, which adds them up, would lose most of it. So part of the street is the same in both.
  const both = new Float32Array(n), own = Math.sqrt(1 - ROOM.alike), same = Math.sqrt(ROOM.alike); for (let i = 0; i < n; i++) both[i] = rnd() * 2 - 1;
  for (let ear = 0; ear < 2; ear++) {
    const x = new Float32Array(n), from = Math.floor(0.045 * sr), swell = 0.03 * sr;
    for (let i = from; i < n; i++) x[i] = ((rnd() * 2 - 1) * own + both[i]! * same) * (1 - Math.exp(-(i - from) / swell)) * Math.exp(-fall * i) * 0.11; // the street
    for (const [ms, g, side] of FRONTS) if (side === ear) { const at = Math.floor((ms / 1000) * sr), len = Math.floor(0.004 * sr); for (let i = 0; i < len; i++) x[at + i]! += (rnd() * 2 - 1) * g * Math.exp((-5 * i) / len); } // a wall is rough: 4 ms of it, not a click
    // Twice through the same two filters: the air takes the top away as it goes, and nothing below 400 Hz comes back at all.
    for (let pass = 0; pass < 2; pass++) {
      let l = 0, h = 0, was = 0;
      for (let i = 0; i < n; i++) { const hi = ROOM.high + (ROOM.dark - ROOM.high) * (i / n), k = 1 - Math.exp((-2 * Math.PI * hi) / sr); l += (x[i]! - l) * k; h = lo * (h + l - was); was = l; x[i] = h; }
    }
    let e = 0; for (let i = 0; i < n; i++) e += x[i]! * x[i]!;
    const g = 1 / Math.sqrt(e), tail = Math.floor(0.12 * sr);
    for (let i = 0; i < n; i++) out[ear * n + i] = x[i]! * g * Math.min(1, (n - 1 - i) / tail);
  }
  return out;
}
