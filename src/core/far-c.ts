// Band C (1500 to 1730 m, things-100.md 31 to 38): what the things there do, for the walk (step.ts, live.ts), for the copy that looks ahead (marks.ts) and for the way-finder (way.ts).
import { cos, hypot, square, tan } from './exact';
import { hitHeight, type Body } from './body';
import type { Live } from './live';
import { clamp, smooth } from './physics';
import { carsAt, ontoCars, overCars } from './band-h';
import { BAGS, BALL, BALLOONS, BODY, BOOM, ROOFS, SCAFFOLD, TRAMPOLINE, UNDERPASS } from './tuning';

/** Metres of air under a beach ball whose front is `ahead` metres in front of his toes. `tall`: it is at the top of a high bounce where they meet; otherwise of a low one. */
export function ballY(ahead: number, tall: boolean): number {
  const top = (high: boolean): number => (high ? BALL.high : BALL.low), half = (high: boolean): number => Math.sqrt(2 * top(high) / BALL.g);
  let t = Math.abs(ahead + (0.6 + 2 * BODY.half) / 2) / BALL.pace, high = tall;
  while (t > half(high)) { t -= half(high); high = !high; if (t <= half(high)) return top(high) - BALL.g * square(half(high) - t) / 2; t -= half(high); }
  return top(high) - BALL.g * t * t / 2;
}

/** A boom, so long after it began its round. up: 0 down across the pavement, 1 up. warn: 0..1, its bell is going. */
export function boomAt(beat: number, since: number): { up: number; warn: number } {
  const { up, warn, moves, down } = BOOM, t = (beat + Math.max(0, since)) % (up + down + 2 * moves);
  if (t < up) return { up: 1, warn: clamp((t - up + warn) / warn) };
  if (t < up + moves) return { up: 1 - (t - up) / moves, warn: 1 };
  return { up: clamp((t - up - moves - down) / moves), warn: 0 };
}
/** Its underside, `d` metres from the post. Infinity where there is none of it. */
const underside = (up: number, d: number): number => { const a = smooth(up) * BOOM.lean; return d < BOOM.clear || d > cos(a) * BOOM.long ? Infinity : 0.74 + tan(a) * d; };
export function boomHits(q: Live, b: Body): boolean {
  const thick = BOOM.thick / cos(smooth(q.act) * BOOM.lean), head = b.y + hitHeight(b);
  for (let i = 0; i <= 4; i++) { const lo = underside(q.act, b.x + BODY.half * (i / 2 - 1) - q.x - BOOM.post); if (head > lo && b.y < lo + thick) return true; }
  return false;
}

/** The garden shed behind a trampoline: is he in it? Its roof is low at the sides. */
export function shedHits(q: Live, b: Body): boolean {
  const { shed, ends, wall, roof } = TRAMPOLINE, at = clamp(b.x - q.x, shed, ends), half = (ends - shed) / 2;
  return b.x + BODY.half > q.x + shed && b.x - BODY.half < q.x + ends && b.y < wall + (roof - wall) * (1 - Math.abs(at - shed - half) / half);
}

/** Does he have the balloons now? Only from the air. */
export const grabs = (q: Live, b: Body): boolean => q.id === 'balloons' && !q.gone && !q.away && b.flying && !b.floats && !b.bed && !b.lying && !b.nearly && reaches(q.x, b.x, b.y);
export const reaches = (front: number, x: number, y: number): boolean => hypot(front + BALLOONS.knot - x, BALLOONS.y - y - BODY.middle) <= BODY.reach;

/** Is he in an underpass, so that what comes out of him comes back? */
export const echoes = (live: readonly Live[], x: number): boolean => live.some(q => q.id === 'underpass' && !q.away && x > q.x && x < q.x + UNDERPASS.long);

/** The neighbour with her shopping: does he get it now? It weighs as far as her door. */
export function takesBags(q: Live, b: Body): boolean {
  if (q.id !== 'bags' || q.harmless || q.away || b.x + BODY.half < q.x) return false;
  q.harmless = true; b.laden = q.x + BAGS.far;
  return true;
}

/** A scaffold: he is at the foot of the plank. With his knees bent he goes under it, otherwise up. */
export function takesRoad(q: Live, b: Body): 'up' | 'low' | undefined {
  if (q.id === 'roofs') return takesCars(q, b);
  if (q.id !== 'scaffold' || q.harmless || q.away || b.x < q.x || b.nearly) return undefined;
  q.harmless = true; b.road = { at: b.holding && !b.flying ? 'low' : 'up', from: q.x, to: q.x + q.w };
  return b.road.at;
}
/** How high the walk goes over the street, x metres along the scaffold: up the plank, along the deck, down the other plank. */
export const deckAt = (d: number, long: number): number => (d <= 0 || d >= long ? 0 : SCAFFOLD.h * Math.min(1, d / SCAFFOLD.ramp, (long - d) / SCAFFOLD.ramp));
export const lift = ({ road, flying, airT, airFor }: Body, x: number): number => (road?.at === 'up' && road.cars ? flying ? overCars(x - road.from, road.cars.h0, road.cars.t0, airT, airFor) : carsAt(x - road.from) : road?.at === 'up' ? deckAt(x - road.from, road.to - road.from) : 0);
/** Band H, the parked cars: he is at the first bonnet. Over it, and he comes down on it: his flight is counted from there from now on. */
function takesCars(q: Live, b: Body): 'up' | 'low' | undefined {
  if (q.harmless || q.away || b.x < q.x || b.nearly) return undefined;
  q.harmless = true;
  const { bonnet } = ROOFS, height = b.y0 + b.v0 * b.v0 / (2 * b.g), up = b.flying && !b.bed && !b.lying && !b.drum ? ontoCars(height, Math.sqrt(2 * height / b.g) - (b.v0 / b.g - b.airT), b.g) : undefined;
  b.road = { at: up === undefined ? 'low' : 'up', from: q.x, to: q.x + q.w, cars: { h0: bonnet, t0: b.airT } };
  if (up !== undefined) { b.y0 -= bonnet; b.y -= bonnet; b.airFor = Math.max(b.airT + 1e-6, (b.v0 + Math.sqrt(Math.max(0, b.v0 * b.v0 + 2 * b.g * b.y0))) / b.g); }
  return b.road.at;
}
/** Is this on the other road? */
export const elsewhere = (q: { level?: 'up' | 'low' }, b: Body): boolean => q.level !== undefined && q.level !== b.road?.at;
