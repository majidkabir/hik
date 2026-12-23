// "Trinnet der mangler" (The missing stair), a waltz for people with one shoe.
// The last note is G. It is not in the tune, the chords, the bass, the bells or the voices, and nobody in the game ever reaches it.
// Hik remembers the beginning (A), the band has the middle, the house has the end (D).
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

const P1: Phrase = { chords: ['D7', 'Bm', 'Am', 'D7'], bars: [
  [[0, 69, 1.5], [1.5, 71, 0.5], [2, 69, 1]], [[0, 66, 2], [2, 62, 1]], [[0, 64, 1], [1, 66, 1]], [[0, 69, 3]]] };
const P2: Phrase = { chords: ['D7', 'Am', 'Fo', 'B7'], bars: [
  [[0, 69, 1.5], [1.5, 71, 0.5], [2, 69, 1]], [[0, 72, 2], [2, 71, 1]], [[0, 69, 1], [2, 66, 1]], [[0, 63, 3]]] };
const P3: Phrase = { chords: ['Bm', 'Am', 'D7', 'B7'], bars: [
  [[0, 71, 1.5], [1.5, 72, 0.5], [2, 71, 1]], [[0, 69, 2], [2, 64, 1]], [[0, 66, 1], [2, 69, 1]], [[0, 71, 3]]] };
const P4: Phrase = { chords: ['D7', 'Bm', 'A7', 'D7'], bars: [
  [[0, 74, 1], [1, 72, 1], [2, 69, 1]], [[0, 71, 2], [2, 66, 1]], [[0, 64, 1], [1, 66, 1]], [[0, 62, 3]]] };
const P5: Phrase = { chords: ['B7', 'E5', 'Am', 'D7'], bars: [
  [[0, 75, 1.5], [1.5, 76, 0.5], [2, 75, 1]], [[0, 71, 2], [2, 69, 1]], [[0, 71, 1], [1, 72, 1], [2, 69, 1]], [[1, 66, 2]]] };

export const SONG: Phrase[] = [P1, P2, P1, P4, P3, P5, P1, P4];

/** Nearly our street is printed with the wrong ink: same tune, F natural for F sharp. */
export const wrongInk = (m: number): number => { const p = m % 12; return p === 6 || p === 3 || p === 1 ? m - 1 : m; };

/** The last four footsteps before his own hiccup: C D E F sharp, and then hic instead of the last note. */
export const CLIMB = [72, 74, 76, 78];
export const climb = (pitch: number): number => CLIMB[Math.min(3, Math.max(0, Math.round(pitch * 4) - 1))]!;

/** Six bicycle bells, a pile of thirds from D. The next third after E is G, so that one is skipped. */
export const BELLS = [74, 78, 81, 84, 88, 95];

/** The end of the song, which the house knows. Beat 7 is the note before the last, and it is held until something happens. [beat, midi, beats] */
export const ENDING: Bar = [[-3, 64, 1], [-2, 66, 1], [0, 74, 1], [1, 72, 1], [2, 69, 1], [3, 71, 2], [5, 66, 1], [6, 64, 1]];
export const ENDING_CHORDS: [number, ChordId][] = [[-3, 'Am'], [0, 'D7'], [3, 'Bm'], [6, 'A7'], [7, 'D7']];
export const HELD = 7;
