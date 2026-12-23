// The twelve ways of missing the door, scored from one box of noises.
// Times are seconds since the hiccup, read off the poses in src/art/house.ts: he is in the air until 1.2, the gag is over at 2.6.
// The first 0.3 s belong to the hiccup. Levels are what it takes to be heard above the rattling windows.
import type { GagId } from '../contract';
import type { Name } from './sounds';

/** [seconds, noise, dB, speed] */
export type Cue = readonly [number, Name, number?, number?];
/** The one cue in each gag that carries the joke. tools/audio-check.py makes sure it can be heard. */
export const GAGS: Record<GagId, { cues: Cue[]; joke: number }> = {
  // looks up, looks behind, then takes the lamp down and looks underneath itself
  overRoof: { cues: [[0.62, 'creak', 0], [1.25, 'creakDown', 0], [1.52, 'latch', -4, 1.5], [1.62, 'hop', 0], [1.95, 'hQ', 9], [2.5, 'hop', 4]], joke: 4 },
  // he stirs the lock; it looks into its own keyhole; the real key was on his nose
  spoon: { cues: [[0.42, 'spoon', 9], [1.35, 'creakDown', 0], [1.8, 'keys', 4], [2.2, 'hYes', 0]], joke: 0 },
  // bare wall, and then it goes on turning, one hop every third of a lap
  turnsRound: { cues: [[0.42, 'wall', 11], [0.66, 'oof', 0], [0.8, 'hop', 1], [1.2, 'hop', 1, 1.05], [1.25, 'creak', -2], [1.67, 'hop', 6, 0.95], [2.13, 'hop', 0, 1.03], [2.2, 'hDizzy', 5]], joke: 0 },
  // off on the mat, under the house. It comes down behind him, and he wipes his feet again
  doormat: { cues: [[0.34, 'slide', 10], [1.14, 'hop', 4, 0.85], [1.3, 'scuff', 1], [1.54, 'scuff', 1, 1.2], [1.98, 'hSigh', 15]], joke: 0 },
  // a light for every room he comes through, and then both doors, politely
  straightThrough: { cues: [[0.36, 'pane', 8, 0.85], [0.46, 'pane', 8, 0.95], [0.56, 'pane', 8, 1.07], [0.66, 'pane', 8, 1.2], [0.72, 'creak', 1], [1.8, 'politely', 8], [2.18, 'politely', 11, 0.92], [2.45, 'hYes', 7]], joke: 6 },
  // in through the letter box, out of the chimney at 0.72, flapping, and round again
  withThePost: { cues: [[0.44, 'flap', 8], [0.53, 'paper', -4, 1.5], [0.75, 'pop', 9, 0.9], [0.9, 'paper', 3], [1.04, 'paper', 2, 1.2], [1.3, 'pop', 3, 0.7], [1.7, 'hOh', 0]], joke: 2 },
  // it was the house. Then it comes down
  houseHasIt: { cues: [[0.75, 'mmHm', 3], [1.33, 'shut', 11, 0.95], [1.5, 'pane', 0], [1.58, 'pane', -2, 1.2], [1.68, 'pane', -5, 0.9], [1.85, 'hOh', 1]], joke: 1 },
  // two heads round a tree, always the wrong side
  otherSide: { cues: [[0.46, 'leaves', 4], [0.92, 'leaves', 2, 1.1], [1.0, 'mmHm', 2], [1.4, 'leaves', -2], [1.54, 'hQ', 9], [2.0, 'leaves', 0, 1.1], [2.25, 'hOh', 0]], joke: 4 },
  // a beak, three small complaints, and somebody large going past on tiptoe
  birdBox: { cues: [[0.46, 'plank', 7, 1.3], [0.66, 'peep', 5], [0.8, 'peep', 5, 0.9], [0.9, 'peep', 5, 1.15], [1.24, 'tip', 5], [1.51, 'tip', 1, 1.1], [1.84, 'tip', 0], [2.17, 'tip', 0, 1.1], [2.42, 'hOh', -5]], joke: 4 },
  // he rings on the way up, and on the way down
  highDoor: { cues: [[0.18, 'ding', 14], [0.5, 'creak', -2], [1.02, 'dong', 5], [1.7, 'hSigh', 11]], joke: 2 },
  // good evening. It lifts its chimney back
  goodEvening: { cues: [[0.45, 'mmYes', 6], [1.2, 'stone', 3], [1.66, 'hEvening', 10], [2.3, 'stone', 4, 1.15]], joke: 2 },
  // tied to a lamp post: hop, drag, hop, drag
  lace: { cues: [[0.38, 'cloth', 7], [0.6, 'drag', 2], [1.25, 'hop', 1], [1.3, 'drag', 0, 1.1], [1.77, 'hop', 1], [1.82, 'drag', 0, 0.95], [2.29, 'hop', 0], [2.35, 'hHmm', 0]], joke: 1 },
};
