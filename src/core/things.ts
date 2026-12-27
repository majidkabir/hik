// What stands on the street, as the generator plans it. How it behaves while Hik passes is in live.ts.
import type { FetchId, ObstacleId, PickupId, TrickId } from '../contract';
import type { BandPlayer, Size } from './tuning';

export interface Thing extends Size {
  key: number; id: ObstacleId;
  x: number;            // front edge; a jogger's is where she starts from
  level?: 'up' | 'low'; // band C: on the deck of a scaffold, or under it. Only on that road is it in his way
  tall?: boolean;       // band C, a beach ball: it is up in a high bounce when it gets to him
  stands?: boolean;     // band G, the shopkeeper: he has come out, and is in the way; or false: he will not
  next?: number;        // band G, molehills: the one that comes up next, and whether he is being thrown from one to the next
  riding?: boolean;
  gift?: boolean;       // a kerb that he may walk into
  startles?: boolean;   // second night: her good morning brings on a hiccup, a second after he lands
  row?: boolean;        // one of several, a throw apart: he rides along on them. A cone in a row stands to attention and catches nothing
  rung?: boolean;       // a cone that has already caught it from its neighbour. Once each
  kinder?: boolean;     // it stands alone, and is announced sooner
  beat?: number;        // version 1.4, a sprinkler: how far into its round it is when it begins, seconds
  cats?: boolean;       // version 1.4: what stands behind a cat, and is knocked flat if the cat is sent off. A cone that is the cat's does not pass a hiccup on
  posted?: boolean;     // band B: a cone between two letterboxes. His hat is in the post, so it does not know him: it catches nothing
  who?: BandPlayer;     // band F: which of the marching band it is
  gives?: boolean;      // band B: the letterbox that gives the hat back. It never eats one
  kid?: 0 | 1 | 2;      // band C: which of the three children on scooters
  deck?: number;        // band H, a lamp post beside the parked cars: so high is the road that it is in the way of
  tail?: boolean;       // band H, wind: it begins from behind him, and turns against him
  misty?: boolean;      // band D: it stands in the fog, and is known by its sound
  nth?: number;         // band D: which of the paper boy's bundles it is, from 0
  phrase?: string;      // what the street is saying here, if it is a sentence
  asleep?: boolean; wet?: boolean; word?: boolean;
  ghost?: number;       // where the false copy stands, metres from the real one
}
export interface Treat { key: number; id: PickupId; x: number; y: number; fetch?: FetchId } // fetch: something she wants him to bring. It sounds like a glass of water
/** A stretch of street where the world is drunk in some way. */
export interface Zone { ids: TrickId[]; from: number; to: number }

/** Street that is kept clear for something that needs it. */
export interface Space { from: number; to: number }

export const isPit = (t: Size): boolean => t.hi === 0;
/** Who comes running towards him: the jogger, and (band B) the jogger with her dog. */
export const runs = (id: ObstacleId): boolean => id === 'jogger' || id === 'lead' || id === 'otherhik' || id === 'band';
/** What is not passed but come down on: one of a row, and (band B) a seesaw. */
export const landedOn = (t: { id: ObstacleId; row?: boolean }): boolean => !!t.row || t.id === 'seesaw' || t.id === 'sofa' || t.id === 'trampoline' || t.id === 'drum';
export const hangs = (t: Size): boolean => t.lo > 0;
