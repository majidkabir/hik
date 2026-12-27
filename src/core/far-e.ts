// Band D of the further things, from 2050 m: what each of them does at which moment. Pure clocks and sizes, so that the walk (live.ts), the way-finder (way.ts) and the picture (view.ts) all say the same.
import { GARAGE } from './tuning';

/** A garage door, so long after its round began: how high its underside is, metres from the pavement, and which way it is going. `beat`: where in its round it began. */
export function doorAt(beat: number, since: number): { gap: number; dir: 1 | -1 } {
  const a = 2 * Math.PI * (beat + Math.max(0, since)) / GARAGE.every;
  return { gap: GARAGE.least + (GARAGE.top - GARAGE.least) * (1 + Math.sin(a)) / 2, dir: Math.cos(a) >= 0 ? 1 : -1 };
}
