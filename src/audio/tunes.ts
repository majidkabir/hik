// What the neighbours play. Original tunes with their harmony, two for each of them. A bar is a chord and its notes:
// degree[# or b][' or ,]:beats, 0 is a rest; "-" is a bar without a chord, "ii.V" is a bar with two.
// Each is built like a tune people hum: a small idea, the idea again somewhere else, a high place, and a way home.
// Nobody on this street gets home, so the last bar is always the one before the end.
// tools/audio-tunes.py holds every one of them against the tunes that people know.
export const TUNES = {
  // late, with a cup in the bell: a slow one for nobody in particular, and one with its collar up
  trumpet: [
    "- 5,:.5 7,:.5 | IM 3:2 2:.5 3:.5 7:1 | vi 6:2.5 5:.5 3:.5 5:.5 | ii 4:2 3:.5 4:.5 1':1 | V 7:2.5 6:.5 4:.5 2:.5 | iii 5:1.5 4#:.5 5:1 7:1 | VI7 6:1.5 5:.5 1#:2 | ii 2:1 4:1 6:1 1':1 | V 7:3 0:1",
    "- 5,:1 | i 1:1.5 2:.5 3b:1 5:1 | II7 4#:1.5 5:.5 3b:2 | iv 4:1.5 5:.5 6b:1 1':1 | V 7:1.5 1':.5 5:2 | i 5:1 6b:.5 5:.5 3b:1 1:1 | bVI 6b:1 1':1 5:1 3b:1 | iio 2:1 4:1 3b:.5 2:.5 1:1 | V 7,:3 0:1"],
  // a small orchestra in a small box: a foxtrot, and something with a rose in its teeth
  radio: [
    "I 6:.5 5:.5 3:.5 5:1 1':1 0:.5 | o1 6:.5 5:.5 3:.5 5:1 1#':1 0:.5 | ii 6:.5 4:.5 2:.5 4:1 1':1 0:.5 | V 6:.5 4:.5 2:.5 4:1 7:1 0:.5 | iii 5:.5 3:.5 7,:.5 3:1 7:1 0:.5 | VI7 6:1.5 5:.5 3:1 1#:1 | II7 2:.5 4#:.5 3:.5 6:1 1':1.5 | V 5:1.5 6:.5 4:.5 2:1.5",
    "i 5:1.5 6b:.25 5:.25 4#:.5 5:1 3b:.5 | i 2:.5 3b:2.5 0:1 | iv 6b:1.5 1':.25 6b:.25 5:.5 6b:1 4:.5 | iv 3:.5 4:2.5 0:1 | iio 2:1 4:1 6b:1 1':1 | V 7:1.5 6b:.5 5:1 4:1 | i 3b:.5 5:.5 1':1 3b':1.5 2':.5 | V 7:2 2':1 0:1"],
  // four parts, one of them sure of herself
  choir: [
    "I 5:1 3:1 4:1 5:1 | IV 1':2 6:2 | ii 4:1 2:1 3:1 4:1 | V 7:2 5:1 0:1 | vi 6:1 1':1 7:1 3:1 | II7 4#:2 6:2 | I.VI7 5:1.5 4:.5 3:1 1#:1 | ii.V 2:2 7,:2",
    "i 5:1.5 3b:.5 4:1 5:1 | bVI 1':2 6b:2 | iv 4:1.5 3b:.5 4:1 6b:1 | V 5:2 2:1 0:1 | i 5:1.5 3b:.5 4:1 1':1 | bIII 7b:1 1':1 2':2 | iv 1':1.5 7b:.5 6b:1 4:1 | V 3b:2 2:2"],
  // a waltz with the lamp on, and a waltz with the lamp off
  accordion: [
    "i 1:.5 2:.5 3b:.5 5:.5 1':1 | i 7:.5 1':.5 5:2 | V 7,:.5 1:.5 2:.5 4:.5 7:1 | V 6b:.5 7:.5 4:2 | V 2:.5 3b:.5 4:.5 6b:.5 2':1 | V 1':.5 7:.5 6b:1 4:1 | i 5:1 4#:.5 5:.5 3b:1 | i 3b:2 0:1 | iv 6b:1 4:1 1':1 | iv 1':.5 2':.5 1':2 | i 3b':1 1':1 5:1 | i 3b:.5 5:.5 1':2 | V 2':1 7:1 5:1 | V 6b:1 4:1 2:1 | II7 3b:1 4#:1 1':1 | V 7:3",
    "I 3:1.5 2:.5 3:1 | I 5:2 3:1 | ii 4:1.5 3:.5 4:1 | ii 6:2 4:1 | V 7:1.5 6:.5 7:1 | V 2':1 7:1 4:1 | I 6:1 5:1 3:1 | I 5:3 | IV 6:1 1':1 6:1 | iv 6b:1 1':1 6b:1 | I 5:1 1':1 3':1 | VI7 1#':2 6:1 | II7 2':1.5 1':.5 2':1 | II7 6:1 4#:1 6:1 | V 5:1 4:1 2:1 | V 7,:2 0:1"],
  // what a seven-year-old plays when she has decided to play it right
  recorder: [
    "I 5:1 3:.5 4:.5 5:1 1:1 | IV 6:1 4:.5 5:.5 6:1 2:1 | I 3:.5 5:.5 4:.5 2:.5 3:1 1:1 | V 4:1 2:2 0:1 | I 5:1 3:.5 4:.5 5:1 1':1 | ii 6:1 5:.5 4:.5 2:2 | vi 1':1 5:1 6:1 3:1 | V 4:1 2:2 0:1",
    "i 1:1 5:1 4:.5 2:.5 | i 3b:1 5:2 | bVII 2:1 4:1 3b:.5 2:.5 | bVII 4:1 2:2 | i 1:1 5:1 6:.5 5:.5 | bIII 7b:1 5:2 | bVII 4:1 6:1 2:1 | V 5:1 2:1 0:1"],
  // very proud, and quite far away
  brass: [
    "I 5:1 3:.5 5:.5 1':1 5:1 | I 6:.5 5:.5 4#:.5 5:.5 3:2 | V 4:1 2:.5 4:.5 7:1 4:1 | V 5:.5 6:.5 4:.5 3:.5 2:2 | I 1:1 3:.5 5:.5 1':1 5:1 | IV 6:1.5 1':.5 6:2 | II7 4#:1 6:1 1':1 6:1 | V 5:1 7:1 2':2",
    "I 5:2 4#:.5 5:.5 | I 3':1 1':2 | V 2':2 1':.5 7:.5 | V 4:3 | V 4:2 3:.5 4:.5 | V 2':1 7:2 | I 6:2 5:.5 3:.5 | I 5:3 | IV 6:2 5#:.5 6:.5 | iv 1':1 6b:2 | I 5:2 6:.5 1':.5 | VI7 3':3 | ii 2':2 1':.5 6:.5 | II7 1':1 4#:2 | V 5:1 7:1 2':1 | V 4':2 0:1"],
  // for himself, with the lid down, and for himself, with his foot
  piano: [
    "IM 5:2 3:1 | iii 7:2 5:1 | IV 6:1 3':2 | iv 2':1 1':1 6b:1 | IM 5:2 3:1 | VI7 1#:1 3:1 5:1 | ii 4:2 2:1 | V 7,:2 2:1 | iii 7:2 5:1 | VI7 1#':2 6:1 | ii 6:1 4:1 1':1 | V 7:2 0:1",
    "I 1':.5 5:1 5#:.5 6:.5 3:.5 5:1 | VI7 3:.5 5:1 3:.5 1#:2 | II7 2':.5 6:1 6#:.5 7:.5 4#:.5 6:1 | V 4:.5 6:1 4:.5 2:2 | I 3':.5 1':1 7:.5 7b:.5 6:.5 5:1 | IV 6:.5 1':1 3':.5 1':2 | iv 6b:.5 1':1 3b':.5 1':2 | V 7:.5 2':1 7:.5 5:1 0:1"],
  // enormous, among the tiles
  shower: [
    "- 5,:.5 1:.5 | I 5:3 3:.5 4:.5 | aug 5#:3 5#:.5 6:.5 | IV 1':3 6:1 | iv 6b:2.5 5:.5 4:1 | I 3:3 5:1 | II7 4#:2 6:2 | V 2':3 1':1 | V 7:3 0:1",
    "- 5,:.5 5,:.5 | i 3b:3 2:.5 4:.5 | bIII 5:3 4:.5 6b:.5 | iv 1':2.5 7b:.5 6b:1 | V 5:3 0:1 | i 1':1.5 7b:.5 5:2 | bVI 6b:1.5 5:.5 3b:2 | iio 4:1.5 3b:.5 2:1 4:1 | V 2:3 0:1"],
} as const;
export type Player = keyof typeof TUNES;

/** Semitones above the key, the root first. */
export const CHORDS = {
  I: [0, 4, 7], IM: [0, 4, 11, 7], i: [0, 3, 7], ii: [2, 5, 0, 9], iio: [2, 5, 0, 8], II7: [2, 6, 0, 9], bIII: [3, 7, 10], iii: [4, 7, 2, 11], IV: [5, 9, 0], iv: [5, 8, 0], V: [7, 11, 5, 2],
  bVI: [8, 0, 3], vi: [9, 0, 7, 4], VI7: [9, 1, 7, 4], bVII: [10, 2, 5], o1: [1, 4, 10, 7], aug: [0, 4, 8],
} as const;
export type Chord = readonly number[];

const STEPS = [0, 0, 2, 4, 5, 7, 9, 11];
export interface Note { at: number; m: number; len: number }
export interface Tune {
  notes: Note[];                                      // at: beats from the beginning; m: semitones above the key
  chords: { at: number; len: number; chord: Chord }[];
  bars: number[];                                     // where each of them begins
  beats: number;                                      // to a bar
  length: number;
}
export function read(text: string): Tune {
  const t: Tune = { notes: [], chords: [], bars: [], beats: 0, length: 0 };
  for (const bar of text.split(' | ')) {
    const [names = '-', ...notes] = bar.split(' '), from = t.length; t.bars.push(from);
    for (const w of notes) {
      const [d = '1', l = '1'] = w.split(':'), n = Number(d[0]), len = Number(l), count = (c: string): number => d.split(c).length - 1;
      if (n) t.notes.push({ at: t.length, m: STEPS[n]! + count('#') - count('b') + 12 * count("'") - 12 * count(','), len });
      t.length += len;
    }
    const both = names.split('.'), len = (t.length - from) / both.length; t.beats = Math.max(t.beats, t.length - from);
    if (names !== '-') both.forEach((c, i) => t.chords.push({ at: from + i * len, len, chord: CHORDS[c as keyof typeof CHORDS] }));
  }
  return t;
}

/** The same tune from its second half on, and round to the beginning again: she had been playing for some time when he came by. */
export function fromTheMiddle(t: Tune): Tune {
  const from = t.bars[1]! < t.beats ? t.bars[1]! : 0, bars = t.bars.filter((b) => b >= from), cut = bars[bars.length === 12 ? 8 : bars.length >> 1]!, whole = t.length - from;
  const move = <T extends { at: number }>(list: readonly T[]): T[] => list.map((x) => ({ ...x, at: x.at >= cut ? x.at - cut : x.at - from + t.length - cut })).sort((a, b) => a.at - b.at);
  return { ...t, notes: move(t.notes), chords: move(t.chords), bars: bars.map((b) => (b - cut + whole) % whole).sort((a, b) => a - b), length: whole };
}
