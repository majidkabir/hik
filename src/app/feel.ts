import type { GameEvent, GameView } from '../contract';
import { HIC } from '../core/tuning';
import type { Haptics } from './haptics';

const TICK_EVERY = 0.15;

/** Section 2: a light tick every 0.15 s once he cannot get any fuller, and one thump when it comes out. */
export function createFeel(haptics: Haptics): (events: GameEvent[], view: GameView) => void {
  let ticks = 0;
  return (events, { hik }) => {
    if (events.some(e => (e.type === 'hic' && e.how !== 'cone') || e.type === 'fall')) haptics.thump();
    const due = hik.holding ? Math.floor((hik.hold - HIC.full) / TICK_EVERY) + 1 : 0;
    if (due > ticks) haptics.tick();
    ticks = Math.max(0, due);
  };
}
