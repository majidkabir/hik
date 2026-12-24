import type { GameEvent, GameView } from '../contract';
import { HIC } from '../core/tuning';
import type { Haptics } from './haptics';

const TICK_EVERY = 0.15, AGAIN = 0.09; // seconds: while he shakes, and between two that belong together
const PROUD: readonly number[] = [3, 5, 8]; // lids

/**
 * What the hand feels. A light tick every 0.15 s once he shakes, one firm one when he goes still, one thump when it comes out, and a tick after a really big one.
 * On a lid only a tick, so that a ride is light; a firmer one at the third, the fifth and the eighth. A kerb is two ticks, and so is what nearly went wrong; a hat one. Landing is nothing.
 */
export function createFeel(haptics: Haptics): (events: GameEvent[], view: GameView) => void {
  let ticks = 0, later = 0; // when the second of two is due, 0 = none
  return (events, { hik, t }) => {
    const lid = events.find(e => e.type === 'bounce'), has = (type: GameEvent['type']): boolean => events.some(e => e.type === type);
    const hic = events.find(e => e.type === 'hic' && e.how !== 'cone');
    if (later && (t >= later || t < later - 1)) { later = 0; haptics.tick(); }
    if (lid?.type === 'bounce') { if (PROUD.includes(lid.n)) haptics.firm(); else haptics.tick(); }
    else if (hic?.type === 'hic' || has('fall')) { haptics.thump(); if (hic?.type === 'hic' && hic.big) later = t + AGAIN; }
    else if (has('big') || has('lock')) haptics.firm();
    else if (has('stumble') || has('nearly')) { haptics.tick(); later = t + AGAIN; }
    else if (has('hatOn') || has('hatLost')) haptics.tick();
    const due = hik.big || hik.homing ? ticks : hik.holding ? Math.floor((hik.hold - HIC.full) / TICK_EVERY) + 1 : 0;
    if (due > ticks) haptics.tick();
    ticks = Math.max(0, due);
  };
}
