// Every level in the game, in dB as a phone hears it (loudest 100 ms above 350 Hz), before the limiter.
// The street is quiet. A small hiccup is about 11 dB under a big one: felt, and forgotten.
import type { PlaceId } from '../contract';

// What is heard often (feet, landings, the hold) is clear and never loud; what is loud (hiccups, gags) is where it was in 1.2.
export const MIX = {
  small: -31, mid: -26.5, big: -18, huge: -13, slip: -19, itself: -16, answer: -21.5, cone: -24.5,
  hum: -41.5, humPluck: 3, humRise: 1.5, humAtDoor: -34, lamp: -36, lampAtDoor: -30, pop: -30, tally: -34.5, record: -19,
  step: -34, count: -30, land: -32, landed: -38, thing: -25, story: -21, fall: -21, bells: -25, lid: -23, home: -20, warm: -40, lastNote: -24.5, sight: -28, measure: -30, pencil: -28,
  talk: -28, homeTalk: -25, asleep: -33, together: -28,
  world: -31, door: 0.6, band: -4.5, feetBass: -6, evening: -35, breath: -38,
  music: 0, underStory: -7, underMeasure: -9, spotlight: -11, master: 2.7,
  /** The end of it all goes out the way it always did, at the level it always had: its own limiter, no room, and feet as quiet as they were. */
  end: -2.5, endStep: -38, endHic: -35,
};
/** How much of each goes into the street (room.ts): things, voices, the neighbours behind their wall, and the really big one on top of what a voice sends anyway. */
export const SEND = { fx: 0.12, voice: 0.2, music: 0.3, huge: 0.4 };
/** The margin is nearly silent, so the hiccup does not have to shout there. */
export const HIC_BY_PLACE: Record<PlaceId, number> = { 1: 0, 2: 0, 3: 0, 4: -3, 5: 0 };

export const gain = (db: number): number => 10 ** (db / 20);
/** Sounds are stored at -20. */
export const amp = (db: number): number => gain(db + 20);
