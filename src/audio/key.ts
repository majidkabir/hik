// One key for everything. Whoever is at a window sets it: the lids climb in it (lids.ts), and so do the four steps, the hum, the bells and what he picks up.
// When nobody plays, the street is in G: the key of the song, whose G nobody ever plays.
import { LEAD } from './song';

/** The stair without its home note: re mi fa sol la ti. It climbs and never arrives. */
export const STAIR: readonly number[] = [2, 4, 5, 7, 9, 11];
/** The home note of the street when nobody is at a window. */
export const STREET = 67;
/** The home notes a neighbour may have: G, A, B, C sharp and E. In these keys F sharp, the note this street is stuck on, is a step of the scale,
 *  so the top of his hum never has to move; and none of them has a G in it but G itself, where it is the note nobody gets to. */
export const HOMES: readonly number[] = [7, 9, 11, 1, 4];
const pc = (m: number): number => ((Math.round(m) % 12) + 12) % 12, G = pc(STREET);

/** Is this note in the key, and not a G? */
export const inKey = (m: number, home: number): boolean => { const step = pc(m - home); return (step === 0 || STAIR.includes(step)) && pc(m) !== G; };
/** The nearest note that is. Down before up. */
export const nearest = (m: number, home: number): number => { for (const d of [0, -1, 1, -2, 2]) if (inKey(m + d, home)) return m + d; return m; };
/** By how many semitones a sound with these notes in it has to move, so that all of them are in the key. As few as will do. */
export const fit = (notes: readonly number[], home: number): number => { for (const d of [0, -1, 1, -2, 2, -3, 3, -4, 4, -5, 5, 6]) if (notes.every((m) => inKey(m + d, home))) return d; return 0; };
/** The same as a speed for the recording. */
export const rateFor = (notes: readonly number[], home: number): number => 2 ** (fit(notes, home) / 12);
/** How far a whole set of notes written in G (the bells) is moved for another key: never more than half an octave. */
export const fromG = (home: number): number => ((pc(home - STREET) + 6) % 12) - 6;

/** Up to `n` ways of moving a sound with these notes in it so that it stays in the key, going up: for calling the same thing again, each time a little higher. */
export const rising = (notes: readonly number[], home: number, n: number): number[] => {
  const all: number[] = []; for (let d = -7; d <= 7; d++) if (notes.every((m) => inKey(m + d, home))) all.push(d);
  const at = Math.max(0, Math.min(all.length - n, all.findIndex((d) => d >= 0) - Math.floor(n / 2))); return all.slice(at, at + n);
};
/** The record: five notes up the chord that wants to go home, and it stops one short of home like everything else here. In G: D, F sharp, A, D, F sharp. */
export const fanfare = (home: number): number[] => { const h = 60 + pc(home) - (pc(home) > 3 ? 12 : 0); return [7, 11, 14, 19, 23].map((s) => h + s); };

/** What the hundredth metres ring: every 100 m one bicycle bell, the next of the six each time, which is a third higher. 500 m is a small record: three bells and one who shouts; 1000 m six and two. [which bells, how many shout] */
export const chime = (hundreds: number): [bells: number[], heys: number] => {
  const i = (((hundreds - 1) % 6) + 6) % 6;
  return hundreds % 10 === 0 ? [[0, 1, 2, 3, 4, 5], 2] : hundreds % 5 === 0 ? [[i, (i + 1) % 6, (i + 2) % 6], 1] : [[i], 0];
};

/** The steps of the stair from A4 up, in a key. */
const stair = (home: number): number[] => { const out: number[] = []; for (let m = 69; out.length < 8; m++) if (STAIR.includes(pc(m - home))) out.push(m); return out; };
/** The last four footsteps before his own hiccup go up four steps of the stair. Which four is different every walk (`from`: 0, 1 or 2). */
export const climb = (pitch: number, home: number, from: number): number => stair(home)[from + Math.min(3, Math.max(0, Math.round(pitch * 4) - 1))]!;
/** Every one of them is made at the nearest third of an octave and played a little faster or slower, as the lids are. */
export const cluckFor = (midi: number, material: number): [string, number] => { const base = Math.round(midi / 3) * 3; return [`cluck:${base}:${material}`, 2 ** ((midi - base) / 12)]; };
export const CLUCKS: readonly number[] = [69, 72, 75, 78, 81];

/** The hold. Three or four stairs, the last of them F sharp, always: which ones, he decides once a walk, so that the same hold is the same note for as long as the walk lasts. */
export const STAIRS: readonly (readonly number[])[] = [[57, 60, 62, LEAD], [57, 62, 64, LEAD], [59, 62, LEAD], [54, 57, 60, LEAD], [57, 61, 64, LEAD], [59, 64, LEAD]];
/** The same stairs in the key of whoever is playing: the top stays, the others move to the nearest step of his key, a semitone at most. */
export const stairsIn = (which: number, home: number): number[] => STAIRS[which]!.map((m, i, all) => (i === all.length - 1 ? m : nearest(m, home)));
/** He is on the top stair a little before he is full (0.9 s), and stays there: the last tenth of a second is for hearing that he is.
 *  Then it shakes. */
const TOP_AT = 0.78;
/** Which note so much hold is. It leans on every stair on the way and never stands still: more hold is always a higher note. */
export function humNote(stairs: readonly number[], hold: number, strain = 0): number {
  const x = Math.min(1, Math.max(0, (hold - 0.03) / TOP_AT)) * (stairs.length - 1), i = Math.min(stairs.length - 2, Math.floor(x)), f = x - i;
  return stairs[i]! + (stairs[i + 1]! - stairs[i]!) * (0.3 * f + 0.7 * f * f * f * (f * (6 * f - 15) + 10)) + strain * 0.45;
}
