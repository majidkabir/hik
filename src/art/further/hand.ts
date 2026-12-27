// 94 hand. The artist's hand comes into the picture and draws things in front of him as he walks. Read the pencil before the thing is finished.
// One picture, two parts. The thing, half drawn (what: 'bin', 'cone', 'barrier', 'lamp' or 'hole'; done 0..1): first, and at once, the whole of it in pale blue pencil, as an artist sets a thing out: that is the tell, it says what is coming and how tall. Then the black line goes round it, from the ground up, and the hand with the pencil is at the end of that line. Origin: the front edge of the thing, as for the real one. At done 1 the hand lifts off (away 0..1) and the game stands the real thing there.
// The hand: a right hand, so it comes down from the top right. 2.2 m of pencil with the fist round its upper half, the green sleeve and the skin of the hand that ../rare.ts already has, so that it is the same artist; it is as big as a hand is beside a man 4 cm tall. Idle: the pencil point trembles on the paper, the little finger drums.
// The outlines are those of ../things.ts, as one stroke each: OUT.what, in centimetres. sizeOf() says how wide and tall each one is, in metres.
import { type Base, type Ctx, C, circle, clamp, F, seg, smooth, spline, start } from './kit';

export type Drawn = 'bin' | 'cone' | 'barrier' | 'lamp' | 'hole';
export interface HandState extends Base {
  what?: Drawn;
  done?: number; // 0..1 of the black line
  away?: number; // 0..1 the hand lifts off
}
const OUT: Record<Drawn, number[][]> = {
  bin: [[11, -6, 1], [8, -46], [6, -84, 1], [0, -85, 1], [2, -93], [16, -99], [54, -99], [67, -92], [70, -85, 1], [64, -84, 1], [62, -46], [59, -8, 1], [11, -6, 1]],
  cone: [[0, 0, 1], [0, -7, 1], [8, -8, 1], [12, -34], [20, -66], [25, -69], [30, -66], [39, -34], [42, -8, 1], [50, -7, 1], [50, 0, 1], [0, 0, 1]],
  barrier: [[15, -6, 1], [15, -36, 1], [0, -36, 1], [0, -141, 1], [30, -141, 1], [30, -36, 1], [15, -36, 1], [15, -6, 1], [-3, -6, 1], [-3, 0, 1], [33, 0, 1], [33, -6, 1], [15, -6, 1]],
  lamp: [[96, 0, 1], [98, -18, 1], [104, -18, 1], [108, -120], [112, -220], [92, -262], [50, -262], [36, -240, 1], [6, -232, 1], [10, -216], [24, -202], [48, -202], [62, -216], [66, -232, 1], [36, -240, 1]],
  hole: [[0, 0, 1], [10, 6], [22, 2], [34, 9], [50, 3], [66, 8], [80, 2], [96, 7], [110, 1], [120, 0, 1]],
};
const SIZE: Record<Drawn, [number, number]> = { bin: [0.7, 1], cone: [0.5, 0.7], barrier: [0.3, 1.41], lamp: [1.2, 2.62], hole: [1.2, 0] };
export const sizeOf = (what: Drawn): { w: number; h: number } => ({ w: SIZE[what][0], h: SIZE[what][1] });
export function draw(ctx: Ctx, s: HandState): void {
  const k = start(ctx, s, 587), { p, w, t, c } = k, what = s.what ?? 'bin', done = clamp(s.done ?? 0), away = smooth(s.away ?? 0), sh = spline(OUT[what], false), n = sh.p.length / 2, i = Math.min(n - 1, Math.floor(done * (n - 1))), tr = k.calm || away ? 0 : Math.sin(t * 47) * 0.9;
  p.line(sh, w * 0.8, p.mono || '#4f86e8', 0.9); if (k.ink) { if (what === 'hole') for (const x of [20, 60, 100]) seg(p, [x - 6, 12, x, 18, x + 6, 13], w * 0.6, p.mono || '#4f86e8'); }
  if (done > 0.01) p.line(sh, w * 1.05, undefined, 0.6, 0, done);
  const tx = sh.p[i * 2] + tr, ty = sh.p[i * 2 + 1] - away * 70 + tr * 0.6;
  c.save(); c.translate(tx, ty); c.rotate(-1.2 + away * 0.15 + (k.calm ? 0 : Math.sin(t * 9) * 0.015));
  // the pencil: point, wood, yellow, brass, rubber
  F(p, '0,0! 22,-9! 22,9! z', '#f2c29b', w * 0.8); F(p, '0,0! 7,-3! 7,3! z', '#3a3550', w * 0.4); F(p, '22,-9! 226,-10! 226,10! 22,9! z', C.sun, w); if (k.ink) seg(p, [24, 0, 120, -1, 226, 0], w * 0.6, '#e0a800');
  // the fist round it, well up the pencil so that what is being drawn is seen
  c.translate(76, 0);
  p.shape(spline([[52, 12, 1], [44, 30], [52, 58], [86, 76], [124, 70], [138, 44], [130, 14, 1]], true), '#ffd2b0', w * 1.1); // the heel of the hand, below the pencil
  p.shape(spline([[40, -14, 1], [34, 4], [44, 18], [64, 18], [70, 2], [62, -16, 1]], true), '#ffd2b0', w); // the first finger, over it
  p.shape(spline([[60, -22, 1], [54, -44], [70, -60], [112, -62], [132, -44], [130, -14, 1]], true), '#ffd2b0', w * 1.1); // the back of the hand
  if (k.ink) { for (const x of [78, 98, 116]) seg(p, [x, -58, x - 3, -44, x - 1, -30], w * 0.7); seg(p, [46, 6, 54, 10, 62, 6], w * 0.6); }
  { const dr = k.calm ? 0 : Math.max(0, Math.sin(t * 13)) * 6; p.shape(spline([[96, 70, 1], [92, 88 + dr], [102, 96 + dr], [114, 88 + dr], [116, 68, 1]], true), '#ffd2b0', w * 0.9); } // the little finger, drumming
  p.shape(spline([[122, -58, 1], [190, -74], [250, -70, 1], [262, 60, 1], [196, 66], [128, 62, 1]], true), '#7ec8a0', w * 1.1); p.shape(spline([[120, -56, 1], [136, -60, 1], [142, 62, 1], [126, 62, 1]], true), '#fff', w * 0.9); p.shape(circle(134, 30, 4), C.sun, w * 0.5);
  c.restore();
  k.end();
}
