// Every level in the game, in dB as a phone hears it (loudest 100 ms above 350 Hz), before the limiter.
// The street is quiet. A small hiccup is 9 dB under a big one, and hardly louder than a shoe.
import type { PlaceId } from '../contract';

export const MIX = {
  small: -25, mid: -22, big: -17, slip: -19, itself: -15, answer: -20, cone: -23,
  hum: -36, humAtDoor: -34, lamp: -36, lampAtDoor: -30,
  step: -38, count: -32, land: -38, thing: -25, story: -21, fall: -21, bells: -25, measure: -26, pencil: -28,
  talk: -28, homeTalk: -25, asleep: -33, together: -28,
  world: -31, evening: -37, breath: -40,
  music: 0, underStory: -7, underMeasure: -9, spotlight: -11, master: -1,
};
/** The margin is nearly silent, so the hiccup does not have to shout there. */
export const HIC_BY_PLACE: Record<PlaceId, number> = { 1: 0, 2: 0, 3: 0, 4: -3, 5: 0 };

export const gain = (db: number): number => 10 ** (db / 20);
/** Sounds are stored at -20. */
export const amp = (db: number): number => gain(db + 20);
