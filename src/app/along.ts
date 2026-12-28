// Where everybody lies on the picture of the street (docs/BOARD.md). A street of 4000 m with fifty people on it is not a ruler: close together they lie as they lie, and an empty stretch is one step long and says how long it was.
// Pure sums in pixels of the picture, so that they can be tested without one. No drawing in here.
import type { Sleeper, Which } from './board-wire';

/** On the pavement line, or nearer to us. */
export type Row = 0 | 1;
export interface Placed { s: Sleeper; x: number; row: Row; bed: 0 | 1 | 2 | 3; half: number; last?: boolean }
/** Between two of them: nobody for so many metres, or so many people that are not drawn. */
export interface Between { x: number; metres?: number; more?: number }
export interface Along { people: Placed[]; between: Between[]; wide: number; gate: number; end: number }
/** half: half of what he takes up, in pixels. slip: half of the slip with his name. single: there is only room for one row. unit: a pixel of a page 390 wide. */
export interface Ground { half(s: Sleeper, bed: 0 | 1 | 2 | 3): number; slip: number; single: boolean; /** So tall that he would stand in front of the others: he goes to the back. */ tall?(s: Sleeper): boolean; unit: number }

const GATE = 84, JUMP = 60, STEP = 74, AIR = 10, MOST = 90;

/** So many that a thumb gets through them: the first, the last, whoever lies around him, and of the others every so many. */
export function thin(all: readonly Sleeper[], mine: number | undefined, most = MOST): Sleeper[] {
  if (all.length <= most) return [...all];
  const LOT = 9, near = mine === undefined ? -1 : all.findIndex(s => s.rank >= mine), sure = (i: number): boolean => i < 12 || i === all.length - 1 || (near >= 0 && Math.abs(i - near) <= 8), rest = all.length - 13 - (near >= 0 ? 17 : 0), lots = Math.max(1, (most - 30) / LOT), every = rest / lots; // a handful together, and then a crowd that is only counted: better than every second one
  let i0 = 0; return all.filter((_, i) => sure(i) || i0++ % every < LOT);
}

/** `list`: whoever is known, in any order; `out`: how many there are. */
export function along(which: Which, list: readonly Sleeper[], out: number, g: Ground, mine?: number): Along {
  const jump = Math.max(JUMP, (list.reduce((a, s) => Math.max(a, s.metres), 0)) / 20); // on a long street a stretch has to be longer to be called empty
  const u = g.unit, all = thin([...list].sort((a, b) => a.rank - b.rank || b.metres - a.metres), mine).reverse(), people: Placed[] = [], between: Between[] = [], ends: [number, number] = [GATE * u, GATE * u]; // the end of what is there already, in each row
  let x = GATE * u, was: Sleeper | undefined, turn: Row = 0;
  for (const s of all) {
    const bed = (s.rank <= 3 && which !== 'ever' ? s.rank : 0) as Placed['bed'], half = Math.max(g.slip, g.half(s, bed)), far = was ? s.metres - was.metres : 0, hidden = was ? was.rank - s.rank - 1 : Math.max(0, out - s.rank);
    const wide = !!bed || g.single, back = g.tall?.(s) ?? false;
    if (was && far >= jump || hidden > 0) { const from = Math.max(...ends), long = (hidden > 0 && was && far >= jump ? 232 : hidden > 0 ? 112 : 168) * u; between.push({ x: from + long / 2, ...(was && far >= jump && { metres: Math.round(far) }), ...(hidden > 0 && { more: hidden }) }); ends[0] = ends[1] = from + long; x = Math.max(x, from + long); }
    const row: Row = wide || back ? 0 : ends[0] + half <= ends[1] + half && ends[0] <= ends[1] ? 0 : ends[1] < ends[0] ? 1 : turn; turn = row ? 0 : 1;
    const free = (wide ? Math.max(...ends) : ends[row]) + half + (bed ? 34 : AIR) * u; x = Math.max(free, was && !wide ? x + Math.min(Math.max(far * 5, STEP), 150) * u : free);
    people.push({ s, x, row, bed, half, ...(!was && { last: true }) }); ends[row] = x + half; if (wide) ends[1 - row] = x + half; if (bed === 1) ends[0] = ends[1] = x + half + 74 * u; // Preben needs somewhere to stand
    was = s;
  }
  const end = Math.max(...ends, GATE * u); return { people, between, gate: GATE * u, end, wide: end + 230 * u };
}
/** Who lies nearest to this place. */
export const nearestTo = (people: readonly Placed[], x: number): Placed | undefined => people.reduce<Placed | undefined>((a, b) => (a && Math.abs(a.x - x) <= Math.abs(b.x - x) ? a : b), undefined);
