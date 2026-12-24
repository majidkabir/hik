// What goes on behind the garden wall, and the one thing it says when he hiccups; and what hardly ever happens.
// Seconds are read off src/art/sights.ts and rare.ts.
import type { FetchId, SightId } from '../contract';
import type { Name } from './sounds';
/** [seconds, noise, dB, speed] */
export type Say = readonly [number, Name, number?, number?];
/** While it comes into the picture, if it makes a noise at all. */
export const COMES: Partial<Record<SightId, Name>> = { pianist: 'etude', bath: 'drip', aerial: 'static', duck: 'chat', tuba: 'oompah', knitting: 'needles', goldfish: 'drip', balcony: 'snores', post: 'paper' };
export const ANSWERS: Record<SightId, readonly Say[]> = {
  cat: [[0.02, 'mrrp', 2], [0.55, 'tip', -5]], twins: [[0.05, 'twins', 1]], pianist: [[0, 'bang', 5]], photo: [[0.05, 'hOh', 0], [2.3, 'paper', -4]],
  bath: [[0.05, 'splash', 4], [0.55, 'waaah', -7, 0.7]], aerial: [[0, 'telly', 2]], goldfish: [[0.35, 'blub', 4]], portrait: [[0.12, 'uncle', 3], [2.05, 'creak', -5]],
  chess: [[0, 'pieces', 4]], balcony: [[0.05, 'sorryBin', 1], [0.5, 'lidBin', -3]], plant: [[0, 'pour', 2]], clock: [[0.05, 'thirteen', 0]],
  snail: [[0.05, 'zip', 3]], baby: [[0.3, 'giggle', 1]], duck: [[0.1, 'hangup', 2]], tuba: [[0, 'bwaap', 2]],
  ladder: [[0, 'swish', 3]], curtain: [[0.15, 'rings', 4]], lovers: [[0, 'slipaway', 2]], post: [[0.05, 'ptoo', 3], [0.7, 'mmYes', -4, 0.8]],
  moonlight: [[0, 'dink', 1]], knitting: [[0, 'needles', 8, 1.3]], statue: [[0, 'heave', 6]], housePhoto: [[0.08, 'snap', 9]],
};
export const FETCHED: Record<FetchId, Name> = { milk: 'milk', postcard: 'postcard', bread: 'bread', pate: 'tin', pencil: 'pencilroll', bulb: 'bulb' };
/** Rare things with a clock of their own, by what they are and which part of it. */
export const RARES: Partial<Record<string, readonly Say[]>> = {
  late: [[0.02, 'hop', -1], [0.34, 'hop', 0, 1.05], [0.68, 'hop', 1, 0.97], [1.01, 'hop', 2, 1.03], [1.35, 'hop', 3], [1.4, 'puffs', 1], [1.97, 'hOh', 5], [2.15, 'hop', -4], ...[2.85, 3.2, 3.55, 3.9, 4.25, 4.6].map((t, i): Say => [t, 'tip', 0 - i, 1 + 0.06 * (i % 2)])],
  gust: [[0, 'gust', 4], [0.25, 'flutter', 1], [0.6, 'flutter', 0, 1.15], [1.1, 'flutter', -1, 0.9], [1.5, 'waaah', -9, 1.5]],
  'horse up': [[0.05, 'crumple', 0], [0.35, 'neigh', 3]], 'horse down': [[0.1, 'heave', 2], [0.45, 'stroke', 0]],
  'hand draw': [[0.05, 'stroke', 4], [0.45, 'stroke', 3, 1.15], [0.85, 'stroke', 4, 0.9], [1.25, 'strokelet', 3], [1.42, 'strokelet', 3, 1.2], [1.6, 'pen', 4]],
  'hand in': [[0, 'creak', 2], [0.4, 'politely', 2]], 'hand out': [[0.05, 'creak', 1, 1.1], [0.45, 'politely', 1, 1.1]], 'hand rub': [[0.1, 'rub', 4], [0.7, 'rub', 4, 0.92], [1.3, 'whoosh', -3, 1.4]],
};
/** The evening without hiccups: the key goes in, it turns, and it is the wrong house. */
export const NEXT_DOOR: readonly Say[] = [[0.02, 'pen', 4, 0.8], [0.5, 'latch', 2], [1.0, 'creak', 1], [1.55, 'preben', 5]];
