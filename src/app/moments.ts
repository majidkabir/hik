// Which picture hangs on the poster: the best moment of the walk, or how it ended. A moment is a GameView that is kept, and is drawn again later from closer by.
import type { GameView, ObstacleView } from '../contract';

/** Metres of street that must be in the picture: left, bottom, right, top. */
export type Box = [x0: number, y0: number, x1: number, y1: number];
export type MomentId = 'fall' | 'bed' | 'hats' | 'horse' | 'door' | 'lids' | 'big' | 'friend' | 'hand' | 'ducks' | 'moon' | 'belly' | 'waltz' | 'look';
/** What is left of a view when only a picture is wanted from it; it goes into the save as it is. */
export type Still = Omit<GameView, 'slopeAt'>;
export interface Shot { id: MomentId; view: Still; box: Box }

interface Moment { id: MomentId; worth: number; is(v: GameView): boolean; box(v: GameView): Box; him?: Partial<GameView['hik']> } // him: what is changed about him for the picture
const at = (v: GameView, id: string): ObstacleView | undefined => v.obstacles.find(q => q.id === id && q.ghost === undefined && !q.gone && q.x + q.w > v.hik.x - 0.7 && q.x < v.hik.x + 0.9);
const up = (v: GameView): boolean => v.hik.mode === 'air' && v.hik.spin === 0;
/** Him, from his feet or a little above them to the top of the last hat, with hardly any air: he has to be known at a glance. */
const him = (v: GameView, low = -0.1, high = 1.45): Box => [v.hik.x - 0.7, v.hik.y + low, v.hik.x + 0.7, v.hik.y + high + 0.17 * (v.hik.hats ?? 0)];

const WALL = 0.96; // metres. The garden wall, where Preben walks in his sleep; on the picture they both do
const MOMENTS: readonly Moment[] = [
  { id: 'hand', worth: 7, is: v => v.rare?.id === 'hand' && v.rare.phase === 'wait' && v.rare.x - v.hik.x < 1.4, box: v => [v.hik.x - 0.5, -0.12, v.rare!.x + 1.1, 1.65] },
  { id: 'horse', worth: 7, is: v => v.rare?.id === 'horse' && v.rare.phase === 'ride' && v.rare.t > 0.6, box: v => [v.hik.x - 1, 0.75, v.hik.x + 1.2, 2.4] },
  { id: 'bed', worth: 6, is: v => (v.hik.inBed ?? 0) > 0.4 && v.tonight !== 'swapped', box: v => { const q = at(v, 'hammock'), x = q ? q.x + q.w / 2 : v.hik.x; return [x - 1.3, 0.55, x + 1.3, 1.95]; } },
  { id: 'friend', worth: 6, is: v => v.rare?.id === 'friend' && Math.abs(v.rare.x - v.hik.x) < 1.3 && v.hik.mode === 'walk' && !v.hik.holding && v.house?.phase !== 'tag' && v.house?.phase !== 'done', box: v => [Math.min(v.rare!.x, v.hik.x) - 0.6, WALL - 0.1, Math.max(v.rare!.x, v.hik.x) + 0.7, WALL + 1.6], him: { y: WALL } },
  { id: 'belly', worth: 7, is: v => v.hik.nearly?.id === 'belly' && v.hik.nearly.p > 0.3 && v.hik.nearly.p < 0.55, box: v => { const n = v.hik.nearly!, x = n.x + n.w / 2; return [x - 1.15, Math.max(-0.1, n.top - 1.1), x + 1.15, n.top + 0.95]; }, him: { sinceHic: 9 } },
  { id: 'waltz', worth: 7, is: v => v.hik.nearly?.id === 'waltz' && v.hik.nearly.p > 0.3 && v.hik.nearly.p < 0.7, box: v => [v.hik.x - 1.3, -0.1, v.hik.x + 1.3, 2.05 + 0.17 * (v.hik.hats ?? 0)], him: { sinceHic: 9 } },
  { id: 'hats', worth: 5, is: v => v.hik.hats === 3 && up(v) && v.hik.y > 0.5 && Math.abs(v.hik.vy) < 3 && !v.hik.holding, box: v => him(v, 0.1, 1.5) },
  { id: 'moon', worth: 6, is: v => v.tonight === 'moon' && up(v) && v.hik.y > 1.5 && v.dist > 8, box: v => [v.hik.x - 0.7, v.hik.y - 0.1, v.hik.x + 1.6, v.hik.y + 2.1], him: { sinceHic: 9 } }, // no big word in front of the moon
  { id: 'lids', worth: 4, is: v => up(v) && !!v.lids?.some(l => l.n >= 3 && l.t > 0.1 && l.t < 0.2), box: v => him(v, -0.6) },
  { id: 'door', worth: 4, is: v => v.house?.phase === 'approach' && v.hik.holding && (v.house.keyCm ?? 999) <= 26, box: v => [v.house!.x - 1.3, -0.1, v.house!.x + 1.2, 2.1] },
  { id: 'big', worth: 3, is: v => up(v) && v.hik.y > 2.6 && v.hik.sinceHic > 0.2 && v.hik.vy > 0, box: v => him(v) },
  { id: 'ducks', worth: 3, is: v => up(v) && !!at(v, 'ducks') && v.hik.vy < 0 && v.hik.y > 0.4 && v.hik.y < 0.8, box: v => [v.hik.x - 1.1, -0.12, v.hik.x + 1.1, v.hik.y + 1.4 + 0.17 * (v.hik.hats ?? 0)] },
];

/** How it ended. He sits to the left of what stopped him, asleep, and both can be seen. This is taken while he is still on his way down, because some people are quick with "again". */
function ending(v: GameView): Shot {
  const { hik } = v, fall = { ...hik.fall!, t: 5 }, top = 1.36 + 0.1 * (hik.hats ?? 0), q = v.obstacles.filter(o => o.id === fall.by && o.ghost === undefined).sort((a, b) => Math.abs(a.x + a.w / 2 - hik.x) - Math.abs(b.x + b.w / 2 - hik.x))[0];
  const still = (box: Box, him: Partial<GameView['hik']>, ring = 5): Shot => shot('fall', box, { ...v, house: undefined, rare: v.rare?.phase === 'rub' ? undefined : v.rare, hitStop: ring, hik: { ...hik, y: 0, mode: 'asleep', sinceHic: 9, fall, ...him } });
  if (fall.kind === 'out') return shot('fall', [hik.x - 1, -0.55, hik.x + 1, 1.2], { ...v, house: undefined }); // half in it: a moment later there is nobody to be seen
  if (q && fall.kind === 'woken') { const x = q.x - 0.1; return still([x - 0.6, 0.2, q.x + q.w, 2.16], { x, hats: 0, mode: 'fall', fall: { ...fall, t: 0.9 } }, -1); } // Preben has sat up, and they shake hands. No red ring round that
  if (q?.id === 'washing') { const x = q.x + q.w / 2, y = q.lo - 0.85; return still([x - 1, y - 0.1, x + 1, q.lo + 0.6], { x, y, mode: 'fall', fall: { ...fall, t: 0.4 } }); } // hangs there with the rest of it
  const x = q ? q.x - 0.62 : hik.x;
  return still([x - 0.62, -0.16, q ? Math.min(q.x + q.w, x + 2) + 0.2 : x + 0.8, top], { x });
}
/** Only what is in the picture, and nothing that was written on the street: it goes into the save. */
function shot(id: MomentId, box: Box, { slopeAt: _, ...v }: GameView): Shot {
  const near = (q: { x: number }): boolean => q.x > box[0] - 5 && q.x < box[2] + 3;
  return { id, box: box.map(round) as unknown as Box, view: JSON.parse(JSON.stringify({ ...v, texts: [], marks: [], nears: undefined, coming: undefined, thumb: undefined, slip: undefined, wishes: undefined, wished: undefined, hik: { ...v.hik, safe: 0 }, after: undefined, told: undefined, obstacles: v.obstacles.filter(near), pickups: v.pickups.filter(near) }, (_k, x: unknown) => (typeof x === 'number' ? round(x) : x))) as Still };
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
      for (const m of MOMENTS) if (!kept.has(m.id) && m.is(v)) kept.set(m.id, shot(m.id, m.box(v), { ...v, hik: { ...v.hik, ...m.him } }));
    },
    shots: () => !end ? [] : [end, ...MOMENTS.flatMap(m => kept.get(m.id) ?? [])],
  };
}

const WORTH = new Map<MomentId, number>(MOMENTS.map(m => [m.id, m.worth]));
export const isMoment = (id: unknown): id is MomentId => id === 'fall' || WORTH.has(id as MomentId);
export const worthOf = (s: Shot): number => WORTH.get(s.id) ?? 0;
/** How it ended, or something better. The same walk always gives the same picture; `turn`: another one of it, if there is one. In a power cut one candle finds him only where he fell, and an artist who has gone to bed has drawn only that. */
export function pickShot(shots: readonly Shot[], seed: number, turn = 0): Shot | undefined {
  const best = shots.filter(s => s.id !== 'fall' && s.view.tonight !== 'dark' && s.view.tonight !== 'bed').sort((a, b) => worthOf(b) - worthOf(a)), end = shots.find(s => s.id === 'fall');
  const first = best[0] && (worthOf(best[0]) >= 6 || seed % 10 < worthOf(best[0]) + 1) ? best[0] : end, list = [first, end, ...best].filter((s, i, all): s is Shot => !!s && all.indexOf(s) === i);
  return list[turn % (list.length || 1)] ?? shots[0];
}
