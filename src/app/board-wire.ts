// What the phone and the server say to each other about tonight's street. Both read this file (src/app/board.ts, server/), and it needs no other.
//
// Every question is a POST whose body is `<signature>.<json>`, as plain text, so that no browser asks for permission first (that would be a second request). The signature is the phone's, over `<path>\n<json>`.
// Lists and walks are GETs without a body. Every answer is JSON; one that says no is { error }, and sometimes `again`: seconds until it is worth another try.

/** How many words there are for each part of a name. src/content must have exactly so many, in every language and in the same order. Never change it once there are players: everybody would be called something else. */
export const NAME_PARTS = [64, 64] as const;
export type Name = readonly [number, number];
/** So often somebody may ask for another name. */
export const ROLLS = 100_000;
/** The name that somebody has after so many rolls. Nobody can write anything, and nobody has to be asked: phone and server work it out alike. */
export function nameOf(kid: string, roll: number): Name {
  let h = 0x811c9dc5 ^ roll; for (const c of `${kid}.${roll}`) h = Math.imul(h ^ c.charCodeAt(0), 0x01000193);
  h = Math.imul(h ^ h >>> 15, 0x85ebca6b); h ^= h >>> 13; h = Math.imul(h, 0xc2b2ae35); h = (h ^ h >>> 16) >>> 0;
  return [h % NAME_PARTS[0], Math.floor(h / NAME_PARTS[0]) % NAME_PARTS[1]];
}

/** Seconds. A walk may take as long as its steps, and so much less (a slow request at the beginning) or more (a phone that stutters, a slow request at the end; and a part of the walk). */
export const TIME = { steps: 120, early: 8, late: 15, part: 0.03, pauses: 60, between: 300, mark: 240, stands: 3600, stops: 5 }; // pauses: where only their beginning was told. stands: at most, all together, where the end was told as well; and so many of those: a telephone rings, but nobody may stop to think before every hiccup
export const MARKS = 24;            // at most, in a walk

/** Somebody asleep on the pavement. `metres`: where; in the week: the nights added up. `id`: for watching how he fell. */
export interface Sleeper { id: string; name: Name; metres: number; by: string; rank: number }
export type Which = 'tonight' | 'week' | 'ever';
/** One list, the same for everybody who asks. */
export interface List {
  list: Which; night: number; rules: number;
  ends: number;                     // ms: when the next night begins
  out: number;                      // people who lie somewhere on this list
  top: Sleeper[];                   // the first 50
  along: Sleeper[];                 // and behind them some of the others, spread over the whole street, furthest first, the very last one always
  /** How many got at least 0, 10, 20 ... metres, so that a phone can tell its own rank without asking. */
  least: number[];
}
export interface Around { list: Which; rank?: number; out: number; around: Sleeper[] } // the five before me, me, and the five behind. No rank: I am not on it
/** 'shown': on the board. 'held': the server wants a person to look at it first. 'known': no better than what he has tonight. */
export interface Ended { state: 'shown' | 'held' | 'known'; metres: number; by: string; rank?: number; out: number; around: Sleeper[]; ticket?: Ticket }
export interface Ticket { ticket: string; night: number; rules: number; level: Level }
/** How much the server can still do today. 'slow': ask less. 'closed': nothing more before `again`. */
export type Level = 'open' | 'slow' | 'closed';
export interface Watched { night: number; rules: number; steps: number; touches: string; metres: number; by: string; name: Name }
export type Refused =
  | 'size' | 'form' | 'origin' | 'sign' | 'nowhere'     // not one of ours
  | 'ticket' | 'night' | 'rules' | 'twice' | 'two'      // no ticket for this
  | 'early' | 'late' | 'marks'                          // not in real time
  | 'wrong'                                             // walked again, it does not end like that
  | 'out' | 'often' | 'busy' | 'closed';
export interface No { error: Refused; again?: number; seen?: string; night?: number } // seen: proof that the end was here in time, for the next try
