// Was it walked in real time? By the server's clock only.
import { TIME } from '../src/app/board-wire';

/** The server saw the walk at this step, at this moment (ms). `pause`: the phone said that the walk stood still. */
export interface Seen { steps: number; at: number; pause?: boolean }
/**
 * From the ticket to the end, and between any two moments at which the server saw it: never faster than 120 steps a second, and not much slower.
 * A phone that asks for its ticket while the walk is beginning may look a little fast, when that first request was slow: `early` seconds of it are allowed once, not each time.
 */
export function untimely(issued: number, marks: readonly Seen[], end: Seen): 'early' | 'late' | 'marks' | undefined {
  const all = [{ steps: 0, at: issued }, ...marks, end], stood: number[] = [0]; let stops = 0; // seconds that he stood still until then, and the server saw it: at the beginning of a pause and, at the same step, at its end
  for (let i = 1; i < all.length; i++) { const a = all[i - 1] as Seen, b = all[i]!; const still = a.pause && i < all.length - 1 && b.steps === a.steps && ++stops <= TIME.stops; stood.push(stood[i - 1]! + (still ? Math.max(0, b.at - a.at) / 1000 : 0)); }
  if (stood.at(-1)! > TIME.stands) return 'late';
  const behindAt = (i: number): number => (all[i]!.at - issued) / 1000 - all[i]!.steps / TIME.steps - stood[i]!; // seconds that were not walked
  let ahead = 0; // the furthest that it was ever behind so far: whatever it makes good of that, it has walked too fast
  for (let i = 1; i < all.length; i++) {
    const a = all[i - 1]!, b = all[i]!;
    if (b.steps < a.steps || b.at < a.at) return 'marks';
    if (b.steps - a.steps > TIME.between * TIME.steps) return 'marks';
    ahead = Math.max(ahead, behindAt(i - 1));
    if (behindAt(i) < -TIME.early) return 'early';
    if (behindAt(i) < ahead - TIME.late) return 'early'; // it stood still first and then ran: a request that hung explains some seconds, not more
  }
  const most = TIME.late + TIME.part * end.steps / TIME.steps + (!stops && marks.some(m => m.pause) ? TIME.pauses : 0); // 1.11.3 and before only said when a pause began
  return behindAt(all.length - 1) > most ? 'late' : undefined;
}
