// Every level in the game, in dB as a phone hears it (loudest 100 ms above 350 Hz), before the limiter.
import type { PlaceId } from '../contract';
import type { How } from './hic';

export const MIX = {
  hic: { own: -16, let: -14, slip: -14, after: -20, house: -13, cone: -18 } as Record<How, number>,
  hum: -29, humAtDoor: -33, lamp: -35, lampAtDoor: -30,
  step: -33, count: -20, land: -26, thing: -23, story: -20, fall: -18, bells: -24, measure: -26, pencil: -26,
  talk: -24, homeTalk: -23, asleep: -31, together: -28,
  music: -8, underStory: -13, underMeasure: -16, spotlight: -11, master: -1,
};
/** The margin is nearly silent, so the hiccup does not have to shout there. The hat's family is loud, so the feet do. */
export const HIC_BY_PLACE: Record<PlaceId, number> = { 1: 0, 2: 0, 3: 0, 4: -4, 5: 0 };
export const STEP_BY_PLACE: Record<PlaceId, number> = { 1: 0, 2: 0, 3: 4, 4: 2, 5: 0 };

export const gain = (db: number): number => 10 ** (db / 20);
/** Sounds are stored at -20. */
export const amp = (db: number): number => gain(db + 20);
