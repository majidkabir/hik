// The normal state: a quiet evening. One small thing at a time, some way off, and then nothing again.
import type { GameView, PlaceId } from '../contract';
import type { Budget } from './budget';
import type { Desk } from './desk';
import { between } from './dsp';
import { MIX } from './mix';
import type { Name } from './sounds';

/** What can be heard in each place when nobody is doing anything. */
export const EVENING: Record<PlaceId, readonly Name[]> = {
  1: ['fardog', 'cutlery', 'shutter', 'tele', 'freewheel', 'halyard', 'cough', 'moth', 'leaves', 'drip'],
  2: ['tele', 'drip', 'moth', 'halyard', 'cutlery', 'fardog', 'cough', 'leaves', 'freewheel', 'shutter', 'buzz'],
  3: ['relay', 'tape', 'chain', 'engine', 'buzz', 'plank', 'tock', 'moth', 'halyard', 'cough'],
  4: ['stroke', 'rub', 'sharpen', 'crumple', 'pen', 'strokelet', 'paper'],
  5: ['blackbird', 'pigeon', 'coffee', 'newspaper', 'bottle', 'chirp', 'freewheel', 'shutter', 'cutlery'],
};
const SOFTER: Partial<Record<Name, number>> = { moth: -3, drip: -2, engine: -3, tele: -1, buzz: -5, chirp: -4, blackbird: -2, halyard: -3, bottle: -3 };

export function createQuiet(desk: Desk, budget: Budget) {
  let nextAt = 0;
  return (v: GameView, busy: boolean, other?: readonly Name[], twice = false): void => {
    const t = desk.now;
    if (!nextAt) nextAt = t + between(2, 5);
    if (t < nextAt || v.hik.holding) return;
    nextAt = t + between(10, 20);
    const n = busy ? undefined : budget.any(other ?? EVENING[v.place], other ? 40 : 75);
    if (n && twice) desk.hit(n, MIX.evening - 3, { t: 0.14, pan: between(-0.8, 0.8), rate: 1.02 });
    if (n) desk.hit(n, MIX.evening + (SOFTER[n] ?? 0), { pan: between(-0.8, 0.8), rate: between(0.93, 1.07) });
  };
}
