// Which hiccup comes next. Each run has its favourites, none comes twice within five, and none twice within a minute.
import { rnd } from './dsp';
import { COMMON, RARE, type Kind } from './hic';

/** Some are a joke because they are small. */
export const KIND_LEVEL: Partial<Record<Kind, number>> = { tiny: -7, late: -7, squeak: -3, cork: -1, swallowed: -2, hollow: -1, whistle: -1, horse: -1 };
const SHORT: readonly Kind[] = ['plain', 'squeak', 'double', 'cork', 'inhat', 'yodel', 'hinge', 'backwards', 'croak', 'horse', 'hollow', 'stutter'];
const APART = 5, MINUTE = 62, ONE_IN = 9; // one in nine is a rare one, and there are five of those

export function createKinds() {
  const last: Kind[] = [], at = new Map<Kind, number>(), nth = new Map<Kind, number>();
  let favourites: Kind[] = [], count = 0;
  const shuffled = (list: readonly Kind[]): Kind[] => { const a = [...list]; for (let i = a.length; i--;) { const j = Math.floor(rnd() * (i + 1)), x = a[i]!; a[i] = a[j]!; a[j] = x; } return a; };

  /** At the door there is a joke waiting right behind it, so only a short one will do. */
  function choose(now: number, atDoor = false, not?: Kind): Kind {
    if (count === 0) return atDoor ? 'double' : 'plain'; // the first one anybody hears is the honest one
    const free = (k: Kind): boolean => k !== not && !last.includes(k) && (!atDoor || SHORT.includes(k));
    if (!atDoor && rnd() * ONE_IN < 1) {
      const rare = shuffled(RARE).filter((k) => free(k) && count - (nth.get(k) ?? -99) >= 30);
      if (rare.length) return rare[0]!;
    }
    const rested = COMMON.filter((k) => free(k) && now - (at.get(k) ?? -999) > MINUTE);
    if (!rested.length) return COMMON.filter(free).sort((a, b) => (at.get(a) ?? -999) - (at.get(b) ?? -999))[0]!;
    const weight = (k: Kind): number => (favourites.includes(k) ? 6 : 1) * Math.min(4, 1 + (now - (at.get(k) ?? now - 240)) / 120);
    let x = rnd() * rested.reduce((s, k) => s + weight(k), 0);
    for (const k of rested) { x -= weight(k); if (x <= 0) return k; }
    return rested[0]!;
  }
  return {
    /** Another run, another mood: three or four kinds that come easily today, and were not yesterday's. */
    run() { const old = favourites; favourites = shuffled(COMMON.filter((k) => !old.includes(k))).slice(0, rnd() < 0.5 ? 3 : 4); },
    choose,
    heard(k: Kind, now: number) { last.push(k); if (last.length > APART) last.shift(); at.set(k, now); nth.set(k, count++); },
  };
}
