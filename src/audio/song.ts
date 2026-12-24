// "Trinnet der mangler" (The missing stair), a waltz for people with one shoe.
// The last note is G. It is not in the tune, the chords, the bass, the bells or the voices, and nobody in the game ever reaches it.
// Hik remembers the beginning (A), the street has the middle (B, C, E), the house has the end (D).
// See docs/SOUND.md.

/** F sharp, the last note but one. This is as far as anybody gets. */
export const LEAD = 66;

/** [beat, midi, beats]. Three beats to a bar, one footstep to a beat. The empty beats are where the G would be. */
export type Bar = [number, number, number][];
export interface Phrase { bars: Bar[]; chords: ChordId[] }
export type ChordId = 'D7' | 'Bm' | 'Am' | 'Fo' | 'B7' | 'E5' | 'A7';

// No G anywhere: [bass, inner voices...]
export const CHORDS: Record<ChordId, number[]> = {
  D7: [50, 57, 60, 66], Bm: [47, 59, 62, 66], Am: [45, 57, 60, 64], Fo: [54, 57, 60, 64],
  B7: [47, 57, 63, 66], E5: [52, 59, 64, 71], A7: [45, 57, 61, 64],
};

// The limp: short LONG, LONG short. The tune starts with a hiccup of its own (F sharp up to C), and then finds its feet.
const A: Phrase = { chords: ['D7', 'Bm', 'Am', 'D7'], bars: [
  [[0, 66, 1], [1, 72, 2]], [[0, 71, 2], [2, 69, 1]], [[0, 64, 1], [1, 66, 1]], [[0, 69, 3]]] };
// The answer: the same hiccup, going down.
const B: Phrase = { chords: ['D7', 'Bm', 'Fo', 'B7'], bars: [
  [[0, 72, 1], [1, 66, 2]], [[0, 71, 1], [1, 69, 2]], [[0, 72, 1], [1, 69, 1]], [[0, 66, 3]]] };
const C: Phrase = { chords: ['Am', 'Bm', 'D7', 'E5'], bars: [
  [[0, 76, 2], [2, 72, 1]], [[0, 71, 1], [1, 74, 2]], [[0, 69, 1], [1, 66, 1]], [[0, 64, 3]]] };
const D: Phrase = { chords: ['D7', 'Bm', 'A7', 'D7'], bars: [
  [[0, 74, 1], [1, 72, 2]], [[0, 69, 2], [2, 71, 1]], [[0, 64, 1], [1, 66, 1]], [[0, 62, 3]]] };
const E: Phrase = { chords: ['Bm', 'Am', 'D7', 'D7'], bars: [
  [[0, 71, 1], [1, 66, 2]], [[0, 72, 1], [1, 69, 2]], [[0, 64, 1], [1, 66, 1]], [[0, 72, 3]]] };

export const PHRASES = { A, B, C, D, E };
/** What somebody in a window plays, once in a long while. */
export const OURS: Phrase[] = [PHRASES.A, PHRASES.B, PHRASES.C, PHRASES.E];

/** The last four footsteps before his own hiccup go up, a tone at a time. Where they begin is different every run. */
export const climb = (pitch: number, key: number): number => 72 + key + 2 * Math.min(3, Math.max(0, Math.round(pitch * 4) - 1));

/** Six bicycle bells, a pile of thirds from D. The next third after E is G, so that one is skipped. */
export const BELLS = [74, 78, 81, 84, 88, 95];

/** The end of the song, which the house knows. Beat 7 is the note before the last, and it is held until something happens. [beat, midi, beats] */
export const ENDING: Bar = [[-3, 64, 1], [-2, 66, 1], [0, 74, 1], [1, 72, 2], [3, 69, 2], [5, 71, 1], [6, 64, 1]];
/** The same way home, three times: the one she knows, one that comes from above, and the hiccup itself. One after another, or it would be a doorbell. */
export const ENDINGS: readonly Bar[] = [ENDING,
  [[-3, 69, 1], [-2, 71, 1], [0, 72, 1], [1, 66, 2], [3, 71, 2], [5, 69, 1], [6, 64, 1]],
  [[-3, 72, 1], [-2, 69, 1], [0, 66, 1], [1, 72, 2], [3, 71, 1], [4, 74, 2], [6, 69, 1]]];
export const ENDING_CHORDS: [number, ChordId][] = [[-3, 'Am'], [0, 'D7'], [3, 'Bm'], [6, 'A7'], [7, 'D7']];
export const HELD = 7;
