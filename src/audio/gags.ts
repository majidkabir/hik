// The twelve ways of missing the door, scored from one box of noises: [seconds, noise, dB, speed].
// The hiccup itself comes from its own event, so a turn leaves the first tenth of a second alone.
// In nearly every tag the house has the last word.
import type { GagId } from '../contract';
import type { Name } from './sounds';

export type Cue = [number, Name, number?, number?];

export const GAGS: Record<GagId, { turn: Cue[]; tag: Cue[] }> = {
  overRoof: { turn: [[0.2, 'whoosh', -4]], tag: [[0, 'creak'], [0.45, 'creakDown'], [0.95, 'creak', 0, 1.12], [1.35, 'hQ']] },
  spoon: { turn: [[0.16, 'spoon', 2]], tag: [[0.05, 'creakDown'], [0.5, 'hQ'], [1.25, 'keys', 1]] },
  turnsRound: { turn: [[0.13, 'knock', 3], [0.17, 'oof']], tag: [[0, 'hop'], [0.3, 'hop', 0, 1.05], [0.6, 'hop', 0, 0.95], [0.9, 'hop', 0, 1.03], [0.92, 'creak', -4], [1.3, 'hQ']] },
  doormat: { turn: [[0.12, 'slide', 3]], tag: [[0, 'pop'], [0.25, 'scuff', -1], [0.48, 'scuff', -1, 1.2], [0.7, 'scuff', -1], [1, 'hSigh']] },
  straightThrough: { turn: [[0.1, 'creak'], [0.35, 'panes', 1]], tag: [[0, 'panes', 1, 0.8], [0.5, 'politely', 1], [0.78, 'politely', 1, 0.92], [1.15, 'hYes']] },
  withThePost: { turn: [[0.13, 'flap', 3], [0.3, 'paper']], tag: [[0, 'stone', -2], [0.32, 'pop', 1], [0.4, 'paper'], [0.62, 'paper', -2, 1.2], [0.95, 'pop', 2, 0.75], [1.2, 'hOh']] },
  houseHasIt: { turn: [[0, 'creak', -3]], tag: [[0.05, 'mmHm', 1], [0.75, 'hop', 4, 0.8], [0.8, 'panes', -3], [1.15, 'hOh', 1]] },
  otherSide: { turn: [[0.14, 'leaves', 2]], tag: [[0, 'leaves'], [0.22, 'hQ'], [0.75, 'leaves', 0, 1.1], [0.98, 'mmHm', 1], [1.4, 'leaves', -2], [1.6, 'hQ']] },
  birdBox: { turn: [[0.13, 'plank', 1, 1.3], [0.3, 'peep', 2]], tag: [[0, 'peep', 1, 1.05], [0.13, 'peep', 1, 0.9], [0.24, 'peep', 1, 1.15], [0.5, 'tiptoe'], [1.35, 'hOh', -5]] },
  highDoor: { turn: [[0.12, 'whoosh', -5]], tag: [[0, 'ding', 3], [0.5, 'dong', 3], [1.3, 'hSigh', -2]] },
  goodEvening: { turn: [[0.16, 'mmYes', 2]], tag: [[0, 'stone', 1], [0.5, 'hYes', 1], [1.15, 'stone', -2, 1.15]] },
  lace: { turn: [[0.13, 'cloth', 1]], tag: [[0, 'drag', 1], [0.36, 'hop'], [0.55, 'drag', 0, 1.1], [0.92, 'hop'], [1.1, 'hQ'], [1.2, 'drag', -3, 0.9]] },
};
