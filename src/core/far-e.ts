// Band D of the further things, from 2050 m: what each of them does at which moment. Pure clocks and sizes, so that the walk (live.ts), the way-finder (way.ts) and the picture (view.ts) all say the same.
import { cos, sin } from './exact';
import { BUS, GARAGE, GNOMES, SIZE, STEAM } from './tuning';

/** A garage door, so long after its round began: how high its underside is, metres from the pavement, and which way it is going. `beat`: where in its round it began. */
export function doorAt(beat: number, since: number): { gap: number; dir: 1 | -1 } {
  const a = 2 * Math.PI * (beat + Math.max(0, since)) / GARAGE.every;
  return { gap: GARAGE.least + (GARAGE.top - GARAGE.least) * (1 + sin(a)) / 2, dir: cos(a) >= 0 ? 1 : -1 };
}
/** The doors of the bus, so many seconds after a hiccup that the driver heard: 0..1 through the bell, and how far open they are. */
export function doorsAt(since: number | undefined): { doors: number; warn: number } {
  if (since === undefined || since < 0 || since >= BUS.warn + BUS.shut + BUS.folds) return { doors: 1, warn: 0 };
  if (since < BUS.warn) return { doors: 1, warn: since / BUS.warn };
  const t = since - BUS.warn;
  return { doors: t < BUS.shut ? Math.max(0, 1 - t / BUS.folds) : Math.min(1, (t - BUS.shut) / BUS.folds), warn: 0 };
}
/** Are they shut then? */
export const shutAt = (since: number): boolean => since >= BUS.warn && since < BUS.warn + BUS.shut;
/** A steam lid, so long after its round began: is it letting off steam; and `p`, 0..1 through one puff for the picture: to 0.3 it rattles, then up and down again. `beat`: where in its round it began. */
export function steamAt(beat: number, since: number): { on: boolean; p: number } {
  const { every, lasts, warns, rises } = STEAM, u = (beat + Math.max(0, since)) % every;
  return { on: since >= 0 && u < lasts, p: u < rises ? 0.3 + 0.7 * u / rises : u >= every - warns ? 0.3 * (u - every + warns) / warns : 0 };
}
/** Where in its round a lid has to begin so that it puffs just when he is over it; or so that it is quiet then. */
export const steamBeat = (speed: number, on: boolean): number => { const there = (STEAM.wakes + 0.6) / speed, at = on ? STEAM.lasts / 2 : STEAM.lasts + 0.3; return ((at - there) % STEAM.every + STEAM.every) % STEAM.every; };
/** The gnomes, `tipped` seconds after a hiccup (nothing: they all stand): how high whatever still stands is between two places, metres from the front of the row. */
export function gnomesOver(tipped: number | undefined, from: number, to: number): number {
  let top = 0;
  for (let i = 0; i < GNOMES.n; i++) if (to > i * GNOMES.apart + 0.12 && from < (i + 1) * GNOMES.apart + 0.05 && (tipped ?? -1) < (i + 0.9) * GNOMES.each) top = Math.max(top, GNOMES.low + (SIZE.gnomes.hi - GNOMES.low) * i / (GNOMES.n - 1));
  return top;
}
/** And lying down: how high their backs are there. */
export const rampY = (at: number): number => (at < 0.2 || at > SIZE.gnomes.w ? 0 : 0.12 + (GNOMES.ramp - 0.12) * (at - 0.2) / (SIZE.gnomes.w - 0.2));
