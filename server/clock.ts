// Was it walked in real time? By the server's clock only.
import { TIME } from '../src/app/board-wire';

/** The server saw the walk at this step, at this moment (ms). `pause`: the phone said that the walk stood still. */
export interface Seen { steps: number; at: number; pause?: boolean }
/**
 * From the ticket to the end, and between any two moments at which the server saw it: never faster than 120 steps a second, and not much slower.
 * A phone that asks for its ticket while the walk is beginning may look a little fast, when that first request was slow: `early` seconds of it are allowed once, not each time.
 */
export function untimely(issued: number, marks: readonly Seen[], end: Seen): 'early' | 'late' | 'marks' | undefined {
  const all = [{ steps: 0, at: issued }, ...marks, end], behind = (s: Seen): number => (s.at - issued) / 1000 - s.steps / TIME.steps; // seconds that were not walked
  let ahead = 0; // the furthest that it was ever behind so far: whatever it makes good of that, it has walked too fast
  for (let i = 1; i < all.length; i++) {
    const a = all[i - 1]!, b = all[i]!;
    if (b.steps < a.steps || b.at < a.at) return 'marks';
    if (b.steps - a.steps > TIME.between * TIME.steps) return 'marks';
    ahead = Math.max(ahead, behind(a));
    if (behind(b) < -TIME.early) return 'early';
    if (behind(b) < ahead - TIME.late) return 'early'; // it stood still first and then ran: a request that hung explains some seconds, not more
  }
  const most = TIME.late + TIME.part * end.steps / TIME.steps + (marks.some(m => m.pause) ? TIME.pauses : 0);
  return behind(end) > most ? 'late' : undefined;
}
