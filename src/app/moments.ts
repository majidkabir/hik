// Which picture hangs on the poster: the best moment of the walk, or how it ended. A moment is a GameView that is kept, and is drawn again later from closer by.
import type { GameView, ObstacleView } from '../contract';

/** Metres of street that must be in the picture: left, bottom, right, top. */
export type Box = [x0: number, y0: number, x1: number, y1: number];
export type MomentId = 'fall' | 'bed' | 'hats' | 'horse' | 'door' | 'lids' | 'big' | 'friend' | 'hand' | 'ducks' | 'moon';
/** What is left of a view when only a picture is wanted from it; it goes into the save as it is. */
export type Still = Omit<GameView, 'slopeAt'>;
export interface Shot { id: MomentId; view: Still; box: Box }

interface Moment { id: MomentId; worth: number; is(v: GameView): boolean; box(v: GameView): Box }
const at = (v: GameView, id: string): ObstacleView | undefined => v.obstacles.find(q => q.id === id && q.ghost === undefined && !q.gone && q.x + q.w > v.hik.x - 0.7 && q.x < v.hik.x + 0.9);
const up = (v: GameView): boolean => v.hik.mode === 'air' && v.hik.spin === 0;
const him = (v: GameView, room = 1.05): Box => [v.hik.x - room, v.hik.y - 0.25, v.hik.x + room, v.hik.y + 1.3 + 0.17 * (v.hik.hats ?? 0)];

const MOMENTS: readonly Moment[] = [
  { id: 'hand', worth: 7, is: v => v.rare?.id === 'hand' && v.rare.phase === 'wait' && v.rare.x - v.hik.x < 1.4, box: v => [v.hik.x - 0.5, -0.2, v.rare!.x + 1.2, 1.9] },
  { id: 'horse', worth: 7, is: v => v.rare?.id === 'horse' && v.rare.phase === 'ride' && v.rare.t > 0.6, box: v => [v.hik.x - 1, 0.7, v.hik.x + 1.2, 2.45] },
  { id: 'bed', worth: 6, is: v => (v.hik.inBed ?? 0) > 0.4 && v.tonight !== 'swapped', box: v => { const q = at(v, 'hammock'), x = q ? q.x + q.w / 2 : v.hik.x; return [x - 1.3, 0.55, x + 1.3, 1.95]; } },
  { id: 'friend', worth: 6, is: v => v.rare?.id === 'friend' && Math.abs(v.rare.x - v.hik.x) < 1.3 && v.hik.mode === 'walk' && v.house?.phase !== 'tag' && v.house?.phase !== 'done', box: v => [Math.min(v.rare!.x, v.hik.x) - 0.7, 0.2, Math.max(v.rare!.x, v.hik.x) + 0.7, 2.75] },
  { id: 'hats', worth: 5, is: v => v.hik.hats === 3 && up(v) && v.hik.y > 0.5 && Math.abs(v.hik.vy) < 3 && !v.hik.holding, box: v => him(v) },
  { id: 'moon', worth: 6, is: v => v.tonight === 'moon' && up(v) && v.hik.y > 1.5 && v.dist > 8, box: v => [v.hik.x - 0.7, v.hik.y - 0.12, v.hik.x + 1.8, v.hik.y + 2.3] },
  { id: 'lids', worth: 4, is: v => up(v) && !!v.lids?.some(l => l.n >= 3 && l.t > 0.1 && l.t < 0.2), box: v => [v.hik.x - 1, Math.max(-0.1, v.hik.y - 0.9), v.hik.x + 1, v.hik.y + 1.4 + 0.17 * (v.hik.hats ?? 0)] },
  { id: 'door', worth: 4, is: v => v.house?.phase === 'approach' && v.hik.holding && (v.house.keyCm ?? 999) <= 26, box: v => [v.house!.x - 1.4, -0.15, v.house!.x + 1.2, 1.95] },
  { id: 'big', worth: 3, is: v => up(v) && v.hik.y > 2.6 && v.hik.sinceHic > 0.2 && v.hik.vy > 0, box: v => [v.hik.x - 1.4, v.hik.y - 0.2, v.hik.x + 1.4, v.hik.y + 1.65 + 0.17 * (v.hik.hats ?? 0)] },
  { id: 'ducks', worth: 3, is: v => up(v) && !!at(v, 'ducks') && v.hik.vy < 0 && v.hik.y > 0.45 && v.hik.y < 1, box: v => [v.hik.x - 1.3, -0.15, v.hik.x + 1.3, v.hik.y + 1.35] },
];

/** He falls to the left of what stopped him, as it is drawn (src/art/index.ts), and then he sleeps. This is taken while he is still on his way down, because some people are quick with "again". */
function ending(v: GameView): Shot {
  const { hik, hik: { fall } } = v, q = v.obstacles.filter(o => o.id === fall!.by && o.ghost === undefined).sort((a, b) => Math.abs(a.x + a.w / 2 - hik.x) - Math.abs(b.x + b.w / 2 - hik.x))[0];
  if (fall!.kind === 'out') return shot('fall', [hik.x - 1.2, -0.75, hik.x + 1.2, 1.35], { ...v, house: undefined }); // half in it: a moment later there is nobody to be seen
  const beside = q && fall!.by !== 'jogger' && (fall!.kind === 'trip' || fall!.kind === 'bonk') && Math.abs(q.x - 0.62 - hik.x) < 1.2 ? q.x - 0.62 : hik.x, far = q ? Math.min(q.x + q.w, beside + 1.9) : beside + 1;
  return shot('fall', [beside - 0.75, -0.3, Math.max(far + 0.2, beside + 0.8), 1.5 + 0.1 * (hik.hats ?? 0)], { ...v, house: undefined, rare: v.rare?.phase === 'rub' ? undefined : v.rare, hitStop: 5, hik: { ...hik, y: 0, mode: 'asleep', sinceHic: 9, fall: { ...fall!, t: 5 } } });
}
/** Only what is in the picture, and nothing that was written on the street: it goes into the save. */
function shot(id: MomentId, box: Box, { slopeAt: _, ...v }: GameView): Shot {
  const near = (q: { x: number }): boolean => q.x > box[0] - 5 && q.x < box[2] + 3;
  return { id, box: box.map(round) as unknown as Box, view: JSON.parse(JSON.stringify({ ...v, texts: [], marks: [], nears: undefined, coming: undefined, thumb: undefined, wishes: undefined, wished: undefined, after: undefined, told: undefined, obstacles: v.obstacles.filter(near), pickups: v.pickups.filter(near) }, (_k, x: unknown) => (typeof x === 'number' ? round(x) : x))) as Still };
}
const round = (x: number): number => Math.round(x * 1000) / 1000;

/** Looks at every picture of a walk and keeps the first good one of each kind. shots: nothing until he has fallen. */
export interface Album { look(v: GameView): void; shots(): Shot[] }
export function createAlbum(): Album {
  let kept = new Map<MomentId, Shot>(), end: Shot | undefined, seed = NaN;
  return {
    look(v) {
      if (v.seed !== seed) { kept = new Map(); end = undefined; seed = v.seed; }
      if (v.hik.fall) { if (!end && (v.hik.fall.kind === 'out' ? v.hik.y < -0.28 : v.hik.fall.t > 0.35)) end = ending(v); return; }
      for (const m of MOMENTS) if (!kept.has(m.id) && m.is(v)) kept.set(m.id, shot(m.id, m.box(v), m.id === 'moon' ? { ...v, hik: { ...v.hik, sinceHic: 9 } } : v)); // no big word in front of the moon
    },
    shots: () => !end ? [] : [end, ...MOMENTS.flatMap(m => kept.get(m.id) ?? [])],
  };
}

const WORTH = new Map<MomentId, number>(MOMENTS.map(m => [m.id, m.worth]));
export const isMoment = (id: unknown): id is MomentId => id === 'fall' || WORTH.has(id as MomentId);
export const worthOf = (s: Shot): number => WORTH.get(s.id) ?? 0;
/** How it ended, or something better. The same walk always gives the same picture; `turn`: another one of it, if there is one. In a power cut one candle finds him only where he fell. */
export function pickShot(shots: readonly Shot[], seed: number, turn = 0): Shot | undefined {
  const best = shots.filter(s => s.id !== 'fall' && s.view.tonight !== 'dark').sort((a, b) => worthOf(b) - worthOf(a)), end = shots.find(s => s.id === 'fall');
  const first = best[0] && (worthOf(best[0]) >= 6 || seed % 10 < worthOf(best[0]) + 1) ? best[0] : end, list = [first, end, ...best].filter((s, i, all): s is Shot => !!s && all.indexOf(s) === i);
  return list[turn % (list.length || 1)];
}
